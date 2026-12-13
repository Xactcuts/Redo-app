import { NativeModules, Platform, Share } from 'react-native';

type ReportShareNative = {
  share: (subject: string, text: string, imageUri: string | null, email: boolean) => Promise<boolean>;
  clear: () => Promise<boolean>;
};

const native = (): ReportShareNative | undefined => (Platform.OS === 'android' ? NativeModules.ReportShare : undefined);

/** Kartbilden bygger på OpenStreetMap (ODbL) och OpenFreeMap – källan ska stå med där bilden används. */
export const MAP_IMAGE_CREDIT = 'Kartbild: © OpenStreetMap-bidragsgivare, OpenFreeMap.';

/**
 * Öppnar telefonens mejlapp (`email`) eller delningsruta med rapporten och, om den finns, kartbilden som
 * bilaga. Skickar aldrig något själv. Ger false om ingen app kunde öppnas.
 * Android: egen modul (ReportShareModule.kt). iPhone: delningsrutan, där bilden följer med som fil.
 */
export async function shareReport(opts: { subject: string; text: string; imageUri?: string | null; email: boolean }) {
  const image = opts.imageUri ?? null;
  const text = image ? `${opts.text}\n\n${MAP_IMAGE_CREDIT}` : opts.text;
  const mod = native();
  if (mod) return mod.share(opts.subject, text, image, opts.email);
  await Share.share({ title: opts.subject, message: text, ...(image ? { url: image } : {}) }, { subject: opts.subject });
  return true;
}

/** Tar bort den delade kopian av kartbilden. */
export async function clearSharedReport() {
  await native()?.clear().catch(() => {});
}
