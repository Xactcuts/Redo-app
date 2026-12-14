// Stödlinjer i Sverige. Nummer kontrollerade mot 1177:s lista "Råd och stöd på mejl, chatt och
// telefon vid psykisk ohälsa och beroende" (november 2026). Kontrollera regelbundet – de kan ändras.
//
// Öppettider kontrollerade 2026-12-14 på varje linjes egen sida (hämtade via sammanfattning – stäm av
// ordalydelsen mot sidan före release):
// - Hjälplinjen 90 390: hjalplinjen.se/om-hjalplinjen/ – dygnet runt, året om, även för anhöriga.
// - Jourhavande medmänniska: jourhavande-medmanniska.se – samtal alla nätter kl. 21–06, chatt lör, sön, mån
//   och tis kl. 21–24.
// - Jourhavande präst: svenskakyrkan.se/jourhavandeprast – ring 112 kl. 21–06, chatt alla kvällar kl. 20–24.
// - BRIS 116 111: bris.se/for-barn-och-unga/prata-med-oss/ – telefon och chatt alltid öppna, även på natten.
// - BRIS vuxentelefon om barn: bris.se/for-vuxna/bris-stodlinjer-for-vuxna-om-barn/ – vardagar kl. 9–13.
// - SPES: spes.se – telefon alla dagar kl. 19–22, chatt ons och sön kl. 19–21.
// - Anhöriglinjen: anhorigasriksforbund.se/anhoriglinjen/ – mån, tis, tors och fre kl. 10–15, ons och sön
//   kl. 18–21. (Mind och kommunlistor anger andra tider – förbundets egen sida gäller.)
// - Frisk och Fri, Ätstörningslinjen: friskfri.se/fa-stod/telefonlinjer/ – korta pass vissa dagar.
// - Frisk och Fri, Närståendelinjen: friskfri.se/fa-stod/narstaendelinjen/ – korta pass vissa dagar.
// - Alkoholhjälpen: alkoholhjalpen.se – helgfria vardagar, mån–tors kl. 11–19, fre kl. 11–16.
// - Droghjälpen: droghjalpen.se – helgfria måndagar och torsdagar kl. 9–16.
// - Sluta-Röka-Linjen: slutarokalinjen.se – mån–tors kl. 10–18, fre kl. 10–15.
// - Stödlinjen (spel): stodlinjen.se/om-oss/ett-samtal-med-oss – helgfria vardagar, mån kl. 9–19, tis–ons
//   kl. 9–17, tors kl. 11–19, fre kl. 9–15.
// - Kvinnofridslinjen: kvinnofridslinjen.se – telefon dygnet runt.
// - Stödlinjen för män: stodlinjenforman.se – dygnet runt.
// - Stödlinjen för transpersoner: stodlinjenfortranspersoner.se – dygnet runt.
// - Brottsofferjouren: brottsofferjouren.se – vardagar kl. 9–19, helger kl. 9–12 och 13–16.
// - Välj att sluta: valjattsluta.se – mån–tors kl. 8.30–16, fre kl. 13–16.
// - Polisen 114 14: polisen.se/om-polisen/kontakt/polisens-telefonnummer/ – dygnet runt, alla dagar.
// - 113 13: sosalarm.se (engelska sidan om 113 13) – dygnet runt, året om. krisinformation.se gav 404.
// - 1177: sosalarm.se/112-och-andra-viktiga-nummer/ – "Sjukvårdsrådgivning dygnet runt". 1177.se gick inte att läsa.
// - 112: ingen sida anger öppettid – därför inget `hours`.
// KONTROLLERA: Minds tre linjer (Självmordslinjen 90101, Äldrelinjen, Föräldralinjen) och Giftinformationscentralen
// har inga kontrollerade öppettider – mind.se och giftinformation.se blockerar automatisk läsning. Ägaren
// kontrollerar i webbläsaren.
export type Helpline = {
  title: string;
  text: string;
  tel?: string;
  url?: string;
  /** Öppettider, visas direkt efter numret. Börjar med "dygnet runt" om linjen alltid är öppen. */
  hours?: string;
  /** Visas även på startsidans stödkort. */
  home?: boolean;
};

export const SUPPORT_LIST_URL =
  'https://www.1177.se/liv--halsa/psykisk-halsa/att-soka-stod-och-hjalp/rad-och-stod-pa-chatt-och-telefon-vid-psykisk-ohalsa-och-beroende/';

/** Hänvisning när en linje i listan inte har öppet dygnet runt. */
export const CLOSED_HINT = 'Har linjen stängt? Hjälplinjen 90 390 och 1177 svarar dygnet runt. Vid akut fara – ring 112.';
export const CLOSED_HINT_SHORT = 'Har linjen stängt? Hjälplinjen 90 390 och 1177 svarar dygnet runt.';
export const HOURS_NOTE = 'Öppettiderna kan ändras, till exempel under helger.';

const ALWAYS = 'dygnet runt';

/** Sant om linjen har nummer och kända öppettider som inte är dygnet runt. */
export const isLimited = (h: Helpline) => !!h.tel && !!h.hours && !h.hours.startsWith(ALWAYS);

/** Texten med öppettiden direkt efter numret ("116 006 · vardagar … · stöd efter brott"). */
export function helplineLine(h: Helpline): string {
  if (!h.hours) return h.text;
  const i = h.text.indexOf(' · ');
  const first = i === -1 ? h.text : h.text.slice(0, i);
  if (/^[\d\s–-]+$/.test(first)) {
    return i === -1 ? `${first} · ${h.hours}` : `${first} · ${h.hours}${h.text.slice(i)}`;
  }
  return h.text ? `${h.text} · ${h.hours}` : h.hours;
}

/**
 * Alla linjer med nummer, url och öppettider – på ett ställe. Listorna nedan och i andra filer
 * utgår härifrån och sätter egna, korta texter per målgrupp (`{ ...LINES.spes, text: '…' }`).
 */
export const LINES = {
  r112: { title: '112', text: 'Akut fara för liv, eller om du har skadat dig allvarligt', tel: '112' },
  // KONTROLLERA: ägaren kontrollerar Självmordslinjens öppettider i webbläsaren (mind.se).
  sjalvmord: { title: 'Självmordslinjen', text: '90101 · telefon och chatt, för dig som har tankar på att inte vilja leva', tel: '90101', url: 'https://mind.se' },
  r1177: { title: '1177', text: 'Sjukvårdsrådgivning', tel: '1177', url: 'https://www.1177.se', hours: ALWAYS },
  hjalplinjen: { title: 'Hjälplinjen', text: '90 390 · för dig över 18 vid psykisk ohälsa, kris eller självmordstankar', tel: '90390', hours: ALWAYS },
  medmanniska: { title: 'Jourhavande medmänniska', text: '08-702 16 80', tel: '087021680', url: 'https://jourhavande-medmanniska.se', hours: 'samtal varje natt kl. 21–06, chatt lör–tis kl. 21–24' },
  prast: { title: 'Jourhavande präst', text: 'Ring 112 och fråga efter jourhavande präst. Du behöver inte vara troende', tel: '112', url: 'https://www.svenskakyrkan.se/jourhavande-prast', hours: 'varje natt kl. 21–06, chatt varje kväll kl. 20–24' },
  bris: { title: 'BRIS', text: '116 111 · för dig under 18 år', tel: '116111', url: 'https://www.bris.se', hours: `${ALWAYS}, även chatt` },
  brisVuxen: { title: 'BRIS för vuxna', text: '0771-50 50 50 · om du är orolig för ett barn', tel: '0771505050', hours: 'vardagar kl. 9–13' },
  // KONTROLLERA: ägaren kontrollerar Äldrelinjens öppettider i webbläsaren (mind.se).
  aldre: { title: 'Äldrelinjen', text: '020-22 22 33 · för dig som är 65 år eller äldre', tel: '020222233', url: 'https://mind.se' },
  // KONTROLLERA: ägaren kontrollerar Föräldralinjens öppettider i webbläsaren (mind.se).
  foraldra: { title: 'Föräldralinjen (Mind)', text: '020-85 20 00 · för föräldrar och vuxna som oroar sig för unga', tel: '020852000' },
  anhorig: { title: 'Anhöriglinjen', text: '0200-23 95 00 · för dig som är anhörig', tel: '0200239500', hours: 'mån, tis, tors och fre kl. 10–15, ons och sön kl. 18–21' },
  spes: { title: 'SPES', text: '020-18 18 00 · för dig som har förlorat någon genom självmord', tel: '020181800', hours: 'alla dagar kl. 19–22, chatt ons och sön kl. 19–21' },
  friskfri: { title: 'Frisk och Fri', text: '020-20 80 18 · stöd vid ätstörning – chatt, mejl och telefon', tel: '020208018', url: 'https://www.friskfri.se', hours: 'korta telefontider vissa dagar – se tiderna på webben' },
  narstaende: { title: 'Närståendelinjen', text: '0200-12 50 85 · Frisk och Fri, för dig som är närstående till någon med ätstörning', tel: '0200125085', url: 'https://www.friskfri.se/fa-stod/narstaendelinjen/', hours: 'korta telefontider vissa dagar – se tiderna på webben' },
  alkohol: { title: 'Alkoholhjälpen', text: '020-84 44 48 · anonymt stöd om alkohol, även för anhöriga', tel: '020844448', hours: 'helgfria vardagar, mån–tors kl. 11–19, fre kl. 11–16' },
  drog: { title: 'Droghjälpen', text: '020-91 91 91 · stöd om droger, även för anhöriga', tel: '020919191', hours: 'helgfria måndagar och torsdagar kl. 9–16' },
  sluta: { title: 'Sluta Röka-linjen', text: '020-84 00 00 · stöd att sluta med tobak och nikotin', tel: '020840000', hours: 'mån–tors kl. 10–18, fre kl. 10–15' },
  spel: { title: 'Stödlinjen för spelare och anhöriga', text: '020-81 91 00 · om spel om pengar', tel: '020819100', hours: 'helgfria vardagar, mån kl. 9–19, tis–ons kl. 9–17, tors kl. 11–19, fre kl. 9–15' },
  // KONTROLLERA: ägaren kontrollerar Giftinformationscentralens öppettider i webbläsaren (giftinformation.se).
  gift: { title: 'Giftinformationscentralen', text: '010-456 67 00 · frågor om förgiftning (ring 112 om det är akut)', tel: '0104566700' },
  kvinnofrid: { title: 'Kvinnofridslinjen', text: '116 016 · anonymt. För den som utsatts för fysiskt, psykiskt eller sexuellt våld, och anhöriga', tel: '116016', url: 'https://kvinnofridslinjen.se', hours: ALWAYS },
  stodMan: { title: 'Stödlinjen för män', text: '020-80 80 80 · för män utsatta för våld i nära relation eller sexuella övergrepp', tel: '020808080', hours: ALWAYS },
  stodTrans: { title: 'Stödlinjen för transpersoner', text: '020-55 00 00 · för transpersoner utsatta för våld', tel: '020550000', hours: ALWAYS },
  brottsoffer: { title: 'Brottsofferjouren', text: '116 006 · stöd efter brott, även för anhöriga och vittnen', tel: '116006', url: 'https://www.brottsofferjouren.se', hours: 'vardagar kl. 9–19, helger kl. 9–12 och 13–16' },
  valjAttSluta: { title: 'Välj att sluta', text: '020-555 666 · för dig som vill sluta med kontrollerande eller våldsamt beteende', tel: '020555666', hours: 'mån–tors kl. 8.30–16, fre kl. 13–16' },
  polisen: { title: 'Polisen', text: '114 14 · om något har hänt men det inte är akut', tel: '11414', hours: ALWAYS },
  info11313: { title: '113 13', text: 'Information om allvarliga händelser i Sverige', tel: '11313', hours: ALWAYS },
} satisfies Record<string, Helpline>;

export const HELPLINES: Helpline[] = [
  { ...LINES.r112, home: true },
  { ...LINES.sjalvmord, home: true },
  { ...LINES.r1177, home: true },
  LINES.hjalplinjen,
  LINES.medmanniska,
  LINES.bris,
];

// Anonyma samtal och chattar när man känner sig ensam.
export const LONELINESS_LINES: Helpline[] = [
  { ...LINES.medmanniska, text: '08-702 16 80 · anonymt, för alla åldrar' },
  { ...LINES.hjalplinjen, text: '90 390 · för dig över 18' },
  { ...LINES.bris, text: '116 111 · chatt och mejl för dig under 18' },
  LINES.aldre,
  { ...LINES.sjalvmord, text: '90101 · om ensamheten känns outhärdlig' },
];

// Stöd kring alkohol, droger, nikotin och spel.
export const SUBSTANCE_LINES: Helpline[] = [
  LINES.alkohol,
  LINES.drog,
  LINES.sluta,
  LINES.spel,
  { ...LINES.r1177, text: 'Råd om beroende och var du kan få vård', url: 'https://www.1177.se/undersokning-behandling/behandlingar-vid-psykiska-sjukdomar-och-besvar/behandling-och-stod-vid-alkoholproblem/' },
  { title: 'Anonyma Alkoholister', text: 'Möten och gemenskap med andra som vill sluta', url: 'https://www.aa.se' },
  LINES.gift,
];

// När en konflikt handlar om hot, våld eller kontroll.
export const VIOLENCE_LINES: Helpline[] = [
  { ...LINES.r112, text: 'Om du eller någon annan är i fara just nu' },
  LINES.kvinnofrid,
  LINES.stodMan,
  LINES.brottsoffer,
  LINES.bris,
  LINES.valjAttSluta,
];

// För barn och unga – ringa.
export const CHILD_CALL_LINES: Helpline[] = [
  { ...LINES.r112, text: 'Om du eller någon annan är i fara just nu' },
  { ...LINES.bris, text: '116 111 · för dig under 18. Telefon, sms, chatt och mejl. Gratis och anonymt' },
  LINES.polisen,
  { ...LINES.r1177, text: 'Om du har frågor om hälsa eller mår dåligt' },
];

// För barn och unga – chatta och skriva.
export const CHILD_CHAT_LINES: Helpline[] = [
  { title: 'BRIS chatt', text: 'Chatta, sms:a eller mejla med en kurator. För dig under 18', url: 'https://www.bris.se' },
  { title: 'Livslinjen (Mind)', text: 'Chatt för unga om tankar och känslor', url: 'https://mind.se/hitta-hjalp/livslinjen/' },
  { title: 'Tjej- och ungdomsjourer', text: 'Unizons jourer – anonym chatt för tjejer och unga', url: 'https://www.unizonjourer.se' },
  { title: 'Killar.se', text: 'Anonym chatt och forum för killar 10–25 år', url: 'https://killar.se' },
  { title: 'UMO', text: 'Frågor och svar om kropp, känslor och relationer. För dig 13–25', url: 'https://www.umo.se' },
];

// För dig som är anhörig.
export const RELATIVE_LINES: Helpline[] = [
  LINES.anhorig,
  { ...LINES.hjalplinjen, title: 'Hjälplinjen för anhöriga', text: '90390 · om någon över 18 har psykisk ohälsa eller självmordstankar' },
  LINES.foraldra,
  LINES.brisVuxen,
  LINES.spes,
];

// Platser att hitta gemenskap och träffa andra.
export const COMMUNITY: Helpline[] = [
  { title: 'Röda Korset', text: 'Mötesplatser, samtalsgrupper och volontäruppdrag', url: 'https://www.rodakorset.se' },
  { title: 'Mind', text: 'Information, stöd och engagemang kring psykisk hälsa', url: 'https://mind.se' },
  { title: '1177 om psykisk hälsa', text: 'Råd om ensamhet, kris och var du kan få stöd', url: 'https://www.1177.se/liv--halsa/psykisk-halsa/' },
];
