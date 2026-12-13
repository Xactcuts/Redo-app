// REDO – alla färger och mått på ett ställe.
//
// Två teman som byts efter klockslag (se ThemeContext.tsx):
// - "Dagberedskap" (ljust) 07:00–20:59
// - "Nattberedskap" (mörkt) 21:00–06:59
// Varje färg finns i båda teman med samma namn. Färger som används som bakgrund på knappar
// har en egen textfärg (onPrimary, onDanger …) så att kontrasten alltid är minst 4,5:1.
// Rött används bara för SOS och larm. Kontrasten kontrolleras i __tests__/Theme.test.ts.

export type Scheme = 'light' | 'dark';

export type Colors = {
  scheme: Scheme;
  background: string;
  surface: string;
  /** Diskret yta inne i kort, t.ex. citat och tabeller. */
  surfaceAlt: string;
  border: string;
  text: string;
  muted: string;

  primary: string;
  primaryPressed: string;
  primarySoft: string;
  /** Text på primary. */
  onPrimary: string;

  accent: string;
  accentSoft: string;
  /** Text på accent (gul yta). På accentSoft används vanlig text. */
  onAccent: string;
  /** Accentfärgad text på vanlig bakgrund. */
  accentText: string;

  /** SOS och larm – bakgrund på knappar. */
  danger: string;
  onDanger: string;
  /** Röd text på vanlig bakgrund. */
  dangerText: string;
  dangerSoft: string;
  /** Röda ramar, linjer och ikoner (ingen text). */
  dangerLine: string;

  /** Grön text (t.ex. "I säkerhet"). */
  success: string;
  /** Gröna knappar och markeringar, t.ex. hjärtstartare och bockar. */
  successBg: string;
  onSuccess: string;
  successSoft: string;

  info: string;
  onInfo: string;
  infoSoft: string;

  /** Mörk slöja bakom modaler. */
  scrim: string;
  shadow: string;
};

/** "Dagberedskap" – ljust tema, 07:00–20:59. Tema "Totalförsvaret börjar hemma", se REDO_TEMA.md. */
export const lightColors: Colors = {
  scheme: 'light',
  background: '#EFEBDF',
  surface: '#FAF8F1',
  surfaceAlt: '#E6E1D2',
  border: '#D6D0BE',
  text: '#14180F',
  muted: '#4F5546',

  primary: '#3D4A2E',
  primaryPressed: '#2E3922',
  primarySoft: '#DFE3D2',
  onPrimary: '#FFFFFF',

  accent: '#F2B544',
  accentSoft: '#F7E3B8',
  onAccent: '#14180F',
  accentText: '#7A5000',

  danger: '#C62828',
  onDanger: '#FFFFFF',
  dangerText: '#B3261E',
  dangerSoft: '#F6DEDB',
  dangerLine: '#C62828',

  success: '#2F6B2F',
  successBg: '#2F6B2F',
  onSuccess: '#FFFFFF',
  successSoft: '#DDEBD6',

  info: '#2B4C9A',
  onInfo: '#FFFFFF',
  infoSoft: '#DEE5F5',

  scrim: 'rgba(14, 17, 13, 0.5)',
  shadow: '#14180F',
};

/** "Nattberedskap" – mörkt tema, 21:00–06:59. */
export const darkColors: Colors = {
  scheme: 'dark',
  background: '#0E110D',
  surface: '#171C14',
  surfaceAlt: '#12160F',
  border: '#2E3628',
  text: '#E9E4D4',
  muted: '#ABA694',

  primary: '#F2B544',
  primaryPressed: '#D99E2E',
  primarySoft: '#2A2717',
  onPrimary: '#14180F',

  accent: '#F2B544',
  accentSoft: '#3A3222',
  onAccent: '#14180F',
  accentText: '#F2B544',

  danger: '#C62828',
  onDanger: '#FFFFFF',
  dangerText: '#FF8A80',
  dangerSoft: '#3A2229',
  dangerLine: '#E04848',

  success: '#8FCB76',
  successBg: '#2F6B2F',
  onSuccess: '#FFFFFF',
  successSoft: '#1E2A17',

  info: '#9DB4FF',
  onInfo: '#0E110D',
  infoSoft: '#1C2235',

  scrim: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

export const palettes: Record<Scheme, Colors> = { light: lightColors, dark: darkColors };

/** Logotypens färger (skölden), samma i båda teman: petrolfärgad sköld med gult R. */
export const brand = { shield: '#0E5E66', letter: '#F2B544' };

/**
 * Fasta signalfärger med vit text, samma i båda teman – t.ex. HLR-taktens cirkel.
 * Alla har minst 4,5:1 mot vit text.
 */
export const signal = { red: '#C62828', blue: '#1F5FA8', amber: '#8A5A00', green: '#1E7A4C', onSignal: '#FFFFFF' };

/**
 * Markörer i Vatten i kris, samma i båda teman (kartan är alltid ljus). Vit bokstav i varje markör,
 * minst 4,5:1. Rött används inte – det är bara för SOS och larm.
 */
export const waterMarker = {
  tappstalle: signal.green,
  vattenkiosk: signal.blue,
  nodvattenstation: signal.amber,
  trygghetspunkt: '#5B3C88',
  onMarker: '#FFFFFF',
  /** Användarens position. */
  me: '#14180F',
};

/**
 * Lampbilderna i drönarrapporten (Rapportera det som avviker), samma i båda teman. Bilderna visar
 * lampor i mörker, så de ritas alltid på en mörk natthimmel – annars syns det vita ljuset inte i
 * ljust tema. Rött och grönt här är bilder av en drönares lampor, inte text eller knappar.
 */
export const droneLight = {
  sky: '#171B17',
  frame: '#E8E2D2',
  red: '#E5484D',
  green: '#3FB950',
  white: '#FFF6DC',
};

/**
 * Flygvägen i drönarrapporten. Kartan är alltid ljus, därför fasta färger. Punkterna är gula med mörk
 * siffra (samma gula som `accent` i mörkt tema), linjen mörkare gul med mörk kant så att den syns på
 * både vägar och grönområden.
 */
export const dronePath = {
  line: '#E0A21A',
  lineCasing: '#14180F',
  point: '#F2B544',
  pointStroke: '#14180F',
  number: '#14180F',
  me: '#1E6FD9',
  meStroke: '#FFFFFF',
};

/** Blandar två färger: amount = 0 ger a, 1 ger b. */
export function mix(a: string, b: string, amount: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  const out = [1, 3, 5].map((i) => Math.round(ch(a, i) * (1 - amount) + ch(b, i) * amount));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/**
 * Bakgrund för färgade kort (t.ex. känslor): den ljusa pastellen i ljust tema och en mörk,
 * tonad variant i mörkt tema, så att temats textfärger alltid går att läsa.
 */
export const tintedSurface = (pastel: string, c: Colors) => mix(c.surface, pastel, c.scheme === 'light' ? 0.55 : 0.08);

// ---- Vilket tema gäller? ------------------------------------------------------------------------

/** Ljust tema börjar 07:00, mörkt 21:00. */
export const LIGHT_FROM_HOUR = 7;
export const DARK_FROM_HOUR = 21;

export const themeForTime = (date: Date = new Date()): Scheme => {
  const h = date.getHours();
  return h >= LIGHT_FROM_HOUR && h < DARK_FROM_HOUR ? 'light' : 'dark';
};

/** Millisekunder till nästa byte (07:00 eller 21:00). */
export function msUntilNextSwitch(date: Date = new Date()) {
  const next = new Date(date);
  const h = date.getHours();
  if (h < LIGHT_FROM_HOUR) next.setHours(LIGHT_FROM_HOUR, 0, 0, 0);
  else if (h < DARK_FROM_HOUR) next.setHours(DARK_FROM_HOUR, 0, 0, 0);
  else {
    next.setDate(next.getDate() + 1);
    next.setHours(LIGHT_FROM_HOUR, 0, 0, 0);
  }
  return next.getTime() - date.getTime();
}

export type AppearancePref = 'auto' | 'system' | 'light' | 'dark';

export const APPEARANCE_OPTIONS: { value: AppearancePref; label: string; hint: string }[] = [
  { value: 'auto', label: 'Automatiskt efter tid (07–21)', hint: 'Ljust 07–21, mörkt på kvällen och natten' },
  { value: 'system', label: 'Följ telefonens inställning', hint: 'Samma som telefonens ljusa eller mörka läge' },
  { value: 'light', label: 'Alltid ljust', hint: 'Dagberedskap' },
  { value: 'dark', label: 'Alltid mörkt', hint: 'Nattberedskap' },
];

export function resolveScheme(pref: AppearancePref, system: Scheme | null | undefined, date: Date = new Date()): Scheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (pref === 'system') return system ?? themeForTime(date);
  return themeForTime(date);
}

// ---- Kontrast (WCAG 2.1) -------------------------------------------------------------------------

function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Alla kombinationer av text och bakgrund som appen använder. Testas mot 4,5:1. */
export const TEXT_PAIRS: [text: keyof Colors, background: keyof Colors][] = [
  ['text', 'background'],
  ['text', 'surface'],
  ['text', 'surfaceAlt'],
  ['text', 'primarySoft'],
  ['text', 'dangerSoft'],
  ['text', 'successSoft'],
  ['text', 'infoSoft'],
  ['text', 'accentSoft'],
  ['muted', 'background'],
  ['muted', 'surface'],
  ['muted', 'surfaceAlt'],
  ['muted', 'primarySoft'],
  ['primary', 'background'],
  ['primary', 'surface'],
  ['primary', 'primarySoft'],
  ['onPrimary', 'primary'],
  ['onPrimary', 'primaryPressed'],
  ['onAccent', 'accent'],
  ['accentText', 'background'],
  ['accentText', 'surface'],
  ['accentText', 'accentSoft'],
  ['primary', 'surfaceAlt'],
  ['onDanger', 'danger'],
  ['dangerText', 'background'],
  ['dangerText', 'surface'],
  ['dangerText', 'dangerSoft'],
  ['success', 'background'],
  ['success', 'surface'],
  ['success', 'successSoft'],
  ['onSuccess', 'successBg'],
  ['info', 'background'],
  ['info', 'surface'],
  ['info', 'infoSoft'],
  ['onInfo', 'info'],
];

// ---- Mått och text ----------------------------------------------------------------------------------

/** Raka, fältmässiga hörn. pill används för chips och SOS-knappen. */
export const radius = { sm: 4, md: 6, lg: 8, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const font = { hero: 34, title: 26, h2: 20, h3: 17, body: 15, small: 13, tiny: 12 };

/**
 * Egna typsnitt (REDO_TEMA.md avsnitt 2), länkade med react-native.config.js och `npx react-native-asset`.
 * Filnamnen är PostScript-namnen, så samma namn fungerar på Android och iOS. Brödtext använder systemtypsnittet.
 * Sätt inte fontWeight tillsammans med de här – vikten ligger i själva filen, och Android kan annars byta typsnitt.
 * Skarp stil (beredskap, friluftsliv, första hjälpen, arbete): heading/display med versaler och label för etiketter.
 * Mjuk stil (psykisk hälsa, krisstöd, barn): headingSoft utan versaler, och aldrig label.
 */
export const fonts = {
  display: 'BarlowCondensed-ExtraBold', // stora rubriker
  heading: 'BarlowCondensed-Bold', // kort- och sektionsrubriker
  headingSoft: 'BarlowCondensed-SemiBold', // rubriker i psykisk hälsa (ingen versal)
  label: 'IBMPlexMono-SemiBold', // små etiketter: "UPPDRAG 01", "GRATIS"
  labelSoft: 'IBMPlexMono-Medium',
};

/** Stora rubriker får skala med telefonens textstorlek, men högst så här mycket. */
export const DISPLAY_MAX_SCALE = 1.4;
/** Barlow Condensed behöver radhöjd ca 1,05 × storleken så att å, ä och ö inte krockar. */
export const displayLineHeight = (size: number) => Math.round(size * 1.05);

/** Kort: svag skugga i ljust tema, och i mörkt tema ingen skugga utan en ram på 1 px. */
export const cardShadow = (c: Colors) =>
  c.scheme === 'light'
    ? { shadowColor: c.shadow, shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 }
    : { shadowOpacity: 0, elevation: 0, borderWidth: 1, borderColor: c.border };
