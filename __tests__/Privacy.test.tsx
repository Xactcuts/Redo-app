/**
 * @format
 */

import React from 'react';
import { Share } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  reauthenticateWithCredential,
} from 'firebase/auth';
import { doc, getDoc, getDocs, setDoc, writeBatch } from 'firebase/firestore';
import { clearLocalData, deleteAccount, deleteUserData, exportLocalData, exportUserData } from '../src/data/userData';
import { ACCOUNT_SECTIONS, POLICY, PRIVACY_VERSION } from '../src/data/privacyPolicy';
import LoginScreen from '../src/screens/LoginScreen';
import SettingsScreen from '../src/screens/SettingsScreen';

const fs = require('fs') as { readFileSync: (file: string, enc: string) => string };

let mockUser: any = null;
jest.mock('../src/auth/AuthContext', () => ({
  useAuth: () => ({ user: mockUser, initializing: false, refreshUser: jest.fn() }),
}));
// Appen har inga konton i första versionen (beslut 2026-12-16). Testerna med konto slår på flaggan.
let mockAccounts = false;
jest.mock('../src/auth/accounts', () => ({
  get ACCOUNTS_ENABLED() {
    return mockAccounts;
  },
  ACCOUNT_ONLY_ROUTES: ['Mood Tracking'],
  isRouteShown: (route: string) => mockAccounts || route !== 'Mood Tracking',
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));

const user = { uid: 'u1', email: 'a@b.se', displayName: 'Anna', metadata: { creationTime: 'igår' } } as any;
const ts = (iso: string) => ({ toDate: () => new Date(iso) });
const fakeDoc = (id: string, data: object) => ({ id, data: () => data, ref: { id } });

const texts = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll((n) => typeof n.props.children === 'string').map((n) => n.props.children as string);
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
const byText = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === label).length > 0)[0];
const input = (r: ReactTestRenderer.ReactTestRenderer, pred: (p: any) => boolean) =>
  r.root.findAll((n) => typeof n.props.onChangeText === 'function' && pred(n.props))[0];

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  mockUser = null;
  mockAccounts = false;
});

describe('userData', () => {
  test('export samlar allt och gör tidsstämplar till text', async () => {
    (getDocs as jest.Mock)
      .mockResolvedValueOnce({ docs: [fakeDoc('m1', { value: 4, createdAt: ts('2026-11-01T10:00:00Z') })] })
      .mockResolvedValueOnce({ docs: [fakeDoc('s1', { substance: 'alcohol', amount: 2 })] });
    (getDoc as jest.Mock)
      .mockResolvedValueOnce({ exists: () => true, data: () => ({ reasons: ['Katten'] }) }) // main
      .mockResolvedValueOnce({ exists: () => false }) // child
      .mockResolvedValueOnce({ exists: () => true, data: () => ({ consent: { version: 'v1' } }) }); // profil
    await AsyncStorage.setItem('cprTest:u1', JSON.stringify({ score: 12 }));
    await AsyncStorage.setItem('cprTest:annan', JSON.stringify({ score: 1 }));

    const data = await exportUserData(user);
    expect(data.account.email).toBe('a@b.se');
    expect(data.moods).toEqual([{ id: 'm1', value: 4, createdAt: '2026-11-01T10:00:00.000Z' }]);
    expect(data.substanceLog).toHaveLength(1);
    expect(data.safetyPlans).toEqual({ main: { reasons: ['Katten'] } });
    expect(data.profile).toEqual({ consent: { version: 'v1' } });
    expect(data.savedOnThisPhone).toEqual({ 'cprTest:u1': { score: 12 } }); // inte andra användares
  });

  test('radering tar bort alla dokument, planer, profil och lokal data', async () => {
    const batches: any[] = [];
    (writeBatch as jest.Mock).mockImplementation(() => {
      const b = { delete: jest.fn(), commit: jest.fn(() => Promise.resolve()) };
      batches.push(b);
      return b;
    });
    (getDocs as jest.Mock)
      .mockResolvedValueOnce({ docs: [fakeDoc('m1', {}), fakeDoc('m2', {})] })
      .mockResolvedValueOnce({ docs: [] });
    await AsyncStorage.setItem('safetyPlan:u1', '{}');
    await AsyncStorage.setItem('firebase:authUser:x', 'behålls');

    await deleteUserData('u1');
    const deleted = batches.flatMap((b) => b.delete.mock.calls.map((c: any[]) => c[0]));
    expect(deleted).toEqual(expect.arrayContaining([{ id: 'm1' }, { id: 'm2' }]));
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', 'u1', 'safetyPlan', 'main');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', 'u1', 'safetyPlan', 'child');
    expect(doc).toHaveBeenCalledWith(expect.anything(), 'users', 'u1');
    expect(batches.every((b) => b.commit.mock.calls.length === 1)).toBe(true);
    expect(await AsyncStorage.getItem('safetyPlan:u1')).toBeNull();
    expect(await AsyncStorage.getItem('firebase:authUser:x')).toBe('behålls');
  });

  test('kontot raderas först efter att lösenordet har bekräftats', async () => {
    (reauthenticateWithCredential as jest.Mock).mockRejectedValueOnce({ code: 'auth/wrong-password' });
    await expect(deleteAccount(user, 'fel')).rejects.toEqual({ code: 'auth/wrong-password' });
    expect(deleteUser).not.toHaveBeenCalled();

    await deleteAccount(user, 'rätt');
    expect(reauthenticateWithCredential).toHaveBeenLastCalledWith(user, { email: 'a@b.se', password: 'rätt' });
    expect(deleteUser).toHaveBeenCalledWith(user);
  });

  test('export utan konto: allt på telefonen, utan Firebase', async () => {
    await AsyncStorage.setItem('safetyPlan:guest', JSON.stringify({ reasons: ['Katten'] }));
    await AsyncStorage.setItem('substanceLog:guest', JSON.stringify([{ id: '1', substance: 'alcohol' }]));
    await AsyncStorage.setItem('firebase:authUser:x', 'inte med');

    const data = await exportLocalData();
    expect(data.privacyPolicyVersion).toBe(PRIVACY_VERSION);
    expect(data.savedOnThisPhone).toEqual({
      'safetyPlan:guest': { reasons: ['Katten'] },
      'substanceLog:guest': [{ id: '1', substance: 'alcohol' }],
    });
    expect(getDoc).not.toHaveBeenCalled();
    expect(getDocs).not.toHaveBeenCalled();
  });

  test('rensa telefonen tar bara appens egna nycklar', async () => {
    await AsyncStorage.setItem('firstAidChecklist:prepare:u1', '[1]');
    await AsyncStorage.setItem('childPlan:u2', '{}');
    await AsyncStorage.setItem('firebase:authUser:x', 'behålls');
    expect(await clearLocalData()).toBe(2);
    expect(await AsyncStorage.getItem('firebase:authUser:x')).toBe('behålls');
  });
});

describe('Integritetspolicyn för första versionen utan konton (beslut 2026-12-16)', () => {
  const shown = JSON.stringify(POLICY);

  test('policyn som visas nämner inte konton, Firebase eller Firestore', () => {
    expect(shown).not.toMatch(/Firebase|Firestore|eur3|skapa ett konto|ditt konto|samtycke/i);
    expect(POLICY.map((s) => s.title)).toEqual(
      expect.arrayContaining(['Det du sparar finns på din telefon', 'Din position', 'Om du tipsar oss', 'Om du köper Premium', 'Dina rättigheter']),
    );
    expect(shown).toContain('Appen har inga konton.');
    expect(shown).toContain('Jag är i säkerhet:');
    expect(shown).toContain('Sms:et skickas från din egen telefon till de kontakter du själv väljer, och aldrig till oss.');
    expect(shown).toContain('Vatten i kris:');
  });

  test('köpet av Premium: Google Play, det som sparas, loggarna till Google och ordrarna', () => {
    const text = POLICY.find((s) => s.title === 'Om du köper Premium')!.body.join(' ');
    expect(text).toContain('Köpet och betalningen sköts av Google Play enligt Googles villkor. Vi ser aldrig dina kortuppgifter.');
    expect(text).toContain('produktens id och tiden för den senaste kontrollen');
    expect(text).toContain('När du påbörjar ett köp sparas bara starttiden');
    for (const log of ['telefonmodell', 'Android-version', 'appversion', 'språk', 'land', 'nätverkstyp', 'resultatet av anropen']) {
      expect(text).toContain(log);
    }
    expect(text).toContain('bara när du öppnar Nivåer, trycker på Återställ köp, köper Premium eller redan har Premium');
    expect(text).toContain('Xactcuts AB kan se ordrarna');
    expect(POLICY.find((s) => s.title === 'Dina rättigheter')!.body.join(' ')).toContain('dina ordrar i Google Play Console');
  });

  test('"ingen analys" och "bara på telefonen" står aldrig utan förbehåll', () => {
    expect(shown).not.toMatch(/ingen analys|inget lämnar telefonen|lämnar aldrig telefonen/i);
    const saved = POLICY.find((s) => s.title === 'Det du sparar finns på din telefon')!.body;
    expect(saved.find((b) => b.includes('analyserar inte'))).toContain('Googles köpbibliotek');
    expect(saved.find((b) => b.includes('finns bara på din telefon'))).toContain('om du inte själv delar det');
  });

  test('kontoavsnitten finns kvar i ACCOUNT_SECTIONS och visas inte', () => {
    const saved = JSON.stringify(ACCOUNT_SECTIONS);
    expect(saved).toContain('Vilka uppgifter sparar vi om du skapar ett konto?');
    expect(saved).toContain('eur3');
    expect(saved).toContain('Säkerhetskopior hos leverantören rensas inom [ange tid');
    for (const s of ACCOUNT_SECTIONS.slice(0, 4)) {
      expect(POLICY.map((p) => p.title)).not.toContain(s.title);
    }
  });

  test('platshållarna finns kvar och är märkta KONTROLLERA', () => {
    const src = fs.readFileSync('src/data/privacyPolicy.ts', 'utf8');
    expect(src).toMatch(/KONTROLLERA: Overpass/);
    expect(src).toMatch(/KONTROLLERA: OpenFreeMaps och AWS/);
    expect(src).toMatch(/KONTROLLERA: hur länge Google sparar raderad Firestore-data i säkerhetskopior/);
    expect(src).toMatch(/KONTROLLERA: jurist – rättslig grund för att behandla mejlen/);
    expect(src).toMatch(/KONTROLLERA: vilka uppgifter om köparen och köpet som syns i Play Console/);
    expect(src).toMatch(/KONTROLLERA: jurist – rättslig grund och lagringstid för ordrarna/);
    expect(shown).toContain('Rättslig grund: [Ange rättslig grund].');
    expect(shown).toContain('[Ange vilka uppgifter som syns där.]');
    expect(shown).toContain('Rättslig grund för ordrarna: [Ange rättslig grund]. Så länge sparas de: [Ange lagringstid].');
    expect(shown).toContain('[Kontrollera tjänstens villkor och var servrarna finns.]');
    expect(shown).toContain('[Kontrollera tjänsternas villkor och var servrarna finns.]');
  });
});

describe('Registrering kräver samtycke', () => {
  test('utan kryss skapas inget konto; med kryss sparas samtycket', async () => {
    (createUserWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: { uid: 'ny' } });
    const navigation = { navigate: jest.fn(), goBack: jest.fn(), canGoBack: () => true } as any;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      r = ReactTestRenderer.create(<LoginScreen navigation={navigation} route={{ key: 'l', name: 'Login' } as any} />);
    });
    await ReactTestRenderer.act(() => byText(r, 'Skapa konto').props.onPress());
    await ReactTestRenderer.act(() => input(r, (p) => p.keyboardType === 'email-address').props.onChangeText('ny@b.se'));
    await ReactTestRenderer.act(() => input(r, (p) => p.secureTextEntry).props.onChangeText('hemligt1'));

    const submit = () => r.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((c) => c.props.children === 'Skapa konto').length > 0)[0];
    await ReactTestRenderer.act(async () => {
      await submit().props.onPress();
    });
    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(texts(r)).toContain('Du behöver godkänna båda punkterna för att skapa ett konto.');

    const boxes = r.root.findAll((n) => n.props.accessibilityRole === 'checkbox' && typeof n.props.onPress === 'function');
    await ReactTestRenderer.act(() => boxes[0].props.onPress());
    await ReactTestRenderer.act(() => boxes[1].props.onPress());
    await ReactTestRenderer.act(async () => {
      await submit().props.onPress();
    });
    expect(createUserWithEmailAndPassword).toHaveBeenCalled();
    expect(setDoc).toHaveBeenCalledWith(
      undefined,
      { consent: expect.objectContaining({ version: PRIVACY_VERSION, ageConfirmed: true }) },
      { merge: true },
    );
    expect(navigation.goBack).toHaveBeenCalled();
    await ReactTestRenderer.act(() => r.unmount());
  });
});

describe('Inställningar', () => {
  const navigation = { navigate: jest.fn(), popToTop: jest.fn() } as any;
  const route = { key: 's', name: 'Settings' } as any;

  test('utan konton (första versionen): ingen inloggning, men ladda ner, rensa och integritetspolicy finns', async () => {
    await AsyncStorage.setItem('safetyPlan:guest', JSON.stringify({ reasons: ['Katten'] }));
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r = ReactTestRenderer.create(<SettingsScreen navigation={navigation} route={route} />);
    });
    const t = texts(r);
    expect(t.some((x) => x.startsWith('Logga in'))).toBe(false);
    expect(t).not.toContain('Konto');
    expect(t).not.toContain('Samtycke');
    expect(t).toContain('Dina data');
    // "Rensa" finns en gång, under Dina data.
    expect(r.root.findAll((n) => n.props.accessibilityLabel === 'Rensa data på den här telefonen' && typeof n.props.onPress === 'function')).toHaveLength(1);

    await ReactTestRenderer.act(async () => {
      await byLabel(r, 'Ladda ner mina data').props.onPress();
    });
    const shared = JSON.parse((shareSpy.mock.calls[0][0] as any).message);
    expect(shared.savedOnThisPhone['safetyPlan:guest']).toEqual({ reasons: ['Katten'] });
    expect(getDocs).not.toHaveBeenCalled();

    await ReactTestRenderer.act(() => byLabel(r, 'Integritetspolicy').props.onPress());
    expect(navigation.navigate).toHaveBeenCalledWith('Privacy Policy');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('med konton men utloggad: uppmaning att logga in, men integritetspolicy och rensning finns', async () => {
    mockAccounts = true;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
      r = ReactTestRenderer.create(<SettingsScreen navigation={navigation} route={route} />);
    });
    expect(texts(r)).toContain('Logga in för att hantera ditt konto och din sparade data');
    expect(byLabel(r, 'Rensa data på den här telefonen')).toBeDefined();
    await ReactTestRenderer.act(() => byLabel(r, 'Integritetspolicy').props.onPress());
    expect(navigation.navigate).toHaveBeenCalledWith('Privacy Policy');
    await ReactTestRenderer.act(() => r.unmount());
  });

  test('med konton och inloggad: ladda ner data delas som JSON, och radera konto kräver lösenord', async () => {
    mockAccounts = true;
    mockUser = user;
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' } as any);
    let r!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      r = ReactTestRenderer.create(<SettingsScreen navigation={navigation} route={route} />);
    });

    await ReactTestRenderer.act(async () => {
      await byLabel(r, 'Ladda ner mina data').props.onPress();
    });
    const shared = JSON.parse((shareSpy.mock.calls[0][0] as any).message);
    expect(shared.account.email).toBe('a@b.se');
    expect(shared.privacyPolicyVersion).toBe(PRIVACY_VERSION);

    await ReactTestRenderer.act(() => byLabel(r, 'Radera mitt konto').props.onPress());
    await ReactTestRenderer.act(async () => {
      await byText(r, 'Radera konto permanent').props.onPress();
    });
    expect(texts(r)).toContain('Skriv ditt lösenord för att bekräfta.');
    expect(deleteUser).not.toHaveBeenCalled();

    await ReactTestRenderer.act(() => input(r, (p) => p.accessibilityLabel === 'Lösenord för att radera kontot').props.onChangeText('rätt'));
    await ReactTestRenderer.act(async () => {
      await byText(r, 'Radera konto permanent').props.onPress();
    });
    expect(deleteUser).toHaveBeenCalled();
    expect(navigation.popToTop).toHaveBeenCalled();
    await ReactTestRenderer.act(() => r.unmount());
  });
});
