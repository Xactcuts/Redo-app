import AsyncStorage from '@react-native-async-storage/async-storage';
import { EmailAuthProvider, deleteUser, reauthenticateWithCredential, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { PRIVACY_VERSION } from './privacyPolicy';

// All data som appen sparar per användare. Lägg till här om nya samlingar tillkommer,
// annars kommer de inte med i export och radering.
export const USER_COLLECTIONS = ['moods', 'substanceLog'] as const;
export const SAFETY_DOCS = ['main', 'child'] as const;
// Nycklar som appen sparar lokalt på telefonen (inte Firebase egna inloggningsnycklar).
// `alarmDemo:` står kvar med flit fast larmmodulen inte följer med gratisversionen (beslut 2026-12-16), så att
// "Rensa data" tar bort gammal demodata på testtelefoner.
export const LOCAL_PREFIXES = ['safetyPlan:', 'childPlan:', 'firstAidChecklist:', 'cprTest:', 'whistleNotes:', 'homePrep:', 'winterCar:', 'mountain:', 'alarmDemo:', 'jobBrief:', 'jobDebrief:', 'devTier:', 'iceCard:', 'familyPlan:', 'evacBag:', 'parentPrep:', 'readiness:', 'volunteerSkills:', 'safeMessage:', 'homeFire:', 'iceSafety:', 'safeCircle:', 'dvPlan:', 'waterCrisis:', 'devPosition:', 'droneLog:', 'reminders:', 'substanceLog:', 'premium:'];

const profileRef = (uid: string) => doc(db, 'users', uid);

/** Gör Firestore-tidsstämplar m.m. till vanlig JSON. */
function plain(v: unknown): unknown {
  if (v === null || v === undefined) return v;
  if (typeof (v as { toDate?: unknown }).toDate === 'function') return (v as { toDate: () => Date }).toDate().toISOString();
  if (Array.isArray(v)) return v.map(plain);
  if (typeof v === 'object') return Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, plain(x)]));
  return v;
}

const parse = (s: string | null) => {
  if (s === null) return null;
  try {
    return JSON.parse(s);
  } catch {
    return s;
  }
};

async function localKeys(uid?: string) {
  const all = await AsyncStorage.getAllKeys();
  return all.filter((k) => LOCAL_PREFIXES.some((p) => k.startsWith(p)) && (!uid || k.endsWith(uid)));
}

/** Rätten till dataportabilitet (art. 20): all data om användaren som JSON. */
export async function exportUserData(user: User) {
  const uid = user.uid;
  const collections: Record<string, unknown[]> = {};
  for (const c of USER_COLLECTIONS) {
    const snap = await getDocs(collection(db, 'users', uid, c));
    collections[c] = snap.docs.map((d) => ({ id: d.id, ...(plain(d.data()) as object) }));
  }
  const safetyPlans: Record<string, unknown> = {};
  for (const id of SAFETY_DOCS) {
    const s = await getDoc(doc(db, 'users', uid, 'safetyPlan', id));
    if (s.exists()) safetyPlans[id] = plain(s.data());
  }
  const profile = await getDoc(profileRef(uid));
  const keys = await localKeys(uid);
  const local = keys.length ? await AsyncStorage.getMany(keys) : {};

  return {
    exportedAt: new Date().toISOString(),
    privacyPolicyVersion: PRIVACY_VERSION,
    account: {
      uid,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.metadata?.creationTime ?? null,
    },
    profile: profile.exists() ? plain(profile.data()) : null,
    moods: collections.moods,
    substanceLog: collections.substanceLog,
    safetyPlans,
    savedOnThisPhone: Object.fromEntries(Object.entries(local).map(([k, v]) => [k, parse(v)])),
  };
}

/**
 * Rätten till dataportabilitet (art. 20) utan konto: allt appen har sparat på telefonen, som JSON.
 * Använder inte Firebase. Gäller när appen saknar konton (ACCOUNTS_ENABLED = false).
 */
export async function exportLocalData() {
  const keys = await localKeys();
  const local = keys.length ? await AsyncStorage.getMany(keys) : {};
  return {
    exportedAt: new Date().toISOString(),
    privacyPolicyVersion: PRIVACY_VERSION,
    savedOnThisPhone: Object.fromEntries(Object.entries(local).map(([k, v]) => [k, parse(v)])),
  };
}

/** Raderar all sparad data (men inte själva kontot). */
export async function deleteUserData(uid: string) {
  for (const c of USER_COLLECTIONS) {
    const snap = await getDocs(collection(db, 'users', uid, c));
    // Firestore tillåter högst 500 ändringar per batch.
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }
  const batch = writeBatch(db);
  for (const id of SAFETY_DOCS) batch.delete(doc(db, 'users', uid, 'safetyPlan', id));
  batch.delete(profileRef(uid));
  await batch.commit();
  await clearLocalData(uid);
}

/** Tar bort appens egna uppgifter på telefonen – för en användare, eller allt om uid saknas. */
export async function clearLocalData(uid?: string) {
  const keys = await localKeys(uid);
  if (keys.length) await AsyncStorage.removeMany(keys);
  return keys.length;
}

/** Rätten att bli raderad (art. 17): data och konto. Kräver lösenordet som bekräftelse. */
export async function deleteAccount(user: User, password: string) {
  if (!user.email) throw Object.assign(new Error('no-email'), { code: 'app/no-email' });
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  await deleteUserData(user.uid);
  await deleteUser(user);
}

/** Sparar uttryckligt samtycke (art. 9.2 a) med version och tidpunkt. */
export async function recordConsent(uid: string) {
  await setDoc(
    profileRef(uid),
    { consent: { version: PRIVACY_VERSION, acceptedAt: serverTimestamp(), ageConfirmed: true } },
    { merge: true },
  );
}

export async function loadConsent(uid: string): Promise<{ version: string; acceptedAt: Date | null } | null> {
  try {
    const s = await getDoc(profileRef(uid));
    const c = s.exists() ? (s.data() as { consent?: { version: string; acceptedAt?: { toDate?: () => Date } } }).consent : undefined;
    return c ? { version: c.version, acceptedAt: c.acceptedAt?.toDate?.() ?? null } : null;
  } catch {
    return null;
  }
}
