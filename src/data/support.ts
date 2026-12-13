// Stödlinjer i Sverige. Nummer kontrollerade mot 1177:s lista "Råd och stöd på mejl, chatt och
// telefon vid psykisk ohälsa och beroende" (november 2026). Öppettider för Jourhavande medmänniska
// kontrollerade mot jourhavande-medmanniska.se 2026-12-13. Kontrollera regelbundet – de kan ändras.
export type Helpline = {
  title: string;
  text: string;
  tel?: string;
  url?: string;
  /** Visas även på startsidans stödkort. */
  home?: boolean;
};

export const SUPPORT_LIST_URL =
  'https://www.1177.se/liv--halsa/psykisk-halsa/att-soka-stod-och-hjalp/rad-och-stod-pa-chatt-och-telefon-vid-psykisk-ohalsa-och-beroende/';

export const HELPLINES: Helpline[] = [
  { title: '112', text: 'Akut fara för liv, eller om du har skadat dig allvarligt', tel: '112', home: true },
  { title: 'Självmordslinjen', text: '90101 · telefon och chatt, för dig som har tankar på att inte vilja leva', tel: '90101', url: 'https://mind.se', home: true },
  { title: '1177', text: 'Sjukvårdsrådgivning dygnet runt', tel: '1177', url: 'https://www.1177.se', home: true },
  { title: 'Hjälplinjen', text: '90 390 · för dig över 18 vid psykisk ohälsa, kris eller självmordstankar', tel: '90390' },
  { title: 'Jourhavande medmänniska', text: '08-702 16 80 · samtal varje natt kl. 21–06, chatt vissa kvällar', tel: '087021680', url: 'https://jourhavande-medmanniska.se' },
  { title: 'BRIS', text: '116 111 · för dig under 18 år', tel: '116111', url: 'https://www.bris.se' },
];

// Anonyma samtal och chattar när man känner sig ensam.
export const LONELINESS_LINES: Helpline[] = [
  { title: 'Jourhavande medmänniska', text: 'Samtal varje natt kl. 21–06, chatt vissa kvällar · anonymt, för alla åldrar', tel: '087021680', url: 'https://jourhavande-medmanniska.se' },
  { title: 'Hjälplinjen', text: '90 390 · för dig över 18', tel: '90390' },
  { title: 'BRIS', text: '116 111 · chatt och mejl för dig under 18', tel: '116111', url: 'https://www.bris.se' },
  { title: 'Äldrelinjen', text: '020-22 22 33 · för dig som är 65 år eller äldre', tel: '020222233', url: 'https://mind.se' },
  { title: 'Självmordslinjen', text: '90101 · om ensamheten känns outhärdlig', tel: '90101', url: 'https://mind.se' },
];

// Stöd kring alkohol, droger, nikotin och spel.
export const SUBSTANCE_LINES: Helpline[] = [
  { title: 'Alkoholhjälpen', text: '020-84 44 48 · anonymt stöd om alkohol, även för anhöriga', tel: '020844448' },
  { title: 'Droghjälpen', text: '020-91 91 91 · stöd om droger, även för anhöriga', tel: '020919191' },
  { title: 'Sluta Röka-linjen', text: '020-84 00 00 · stöd att sluta med tobak och nikotin', tel: '020840000' },
  { title: 'Stödlinjen för spelare och anhöriga', text: '020-81 91 00 · om spel om pengar', tel: '020819100' },
  { title: '1177', text: 'Råd om beroende och var du kan få vård', tel: '1177', url: 'https://www.1177.se/undersokning-behandling/behandlingar-vid-psykiska-sjukdomar-och-besvar/behandling-och-stod-vid-alkoholproblem/' },
  { title: 'Anonyma Alkoholister', text: 'Möten och gemenskap med andra som vill sluta', url: 'https://www.aa.se' },
  { title: 'Giftinformationscentralen', text: '010-456 67 00 · frågor om förgiftning (ring 112 om det är akut)', tel: '0104566700' },
];

// När en konflikt handlar om hot, våld eller kontroll.
export const VIOLENCE_LINES: Helpline[] = [
  { title: '112', text: 'Om du eller någon annan är i fara just nu', tel: '112' },
  { title: 'Kvinnofridslinjen', text: '116 016 · dygnet runt, anonymt. För den som utsatts för fysiskt, psykiskt eller sexuellt våld, och anhöriga', tel: '116016', url: 'https://kvinnofridslinjen.se' },
  { title: 'Stödlinjen för män', text: '020-80 80 80 · för män utsatta för våld i nära relation eller sexuella övergrepp', tel: '020808080' },
  { title: 'Brottsofferjouren', text: '116 006 · stöd efter brott, även för anhöriga och vittnen', tel: '116006', url: 'https://www.brottsofferjouren.se' },
  { title: 'BRIS', text: '116 111 · för dig under 18 år', tel: '116111', url: 'https://www.bris.se' },
  { title: 'Välj att sluta', text: '020-555 666 · för dig som vill sluta med kontrollerande eller våldsamt beteende', tel: '020555666' },
];

// För barn och unga – ringa.
export const CHILD_CALL_LINES: Helpline[] = [
  { title: '112', text: 'Om du eller någon annan är i fara just nu', tel: '112' },
  { title: 'BRIS', text: '116 111 · för dig under 18. Telefon, sms, chatt och mejl. Gratis och anonymt', tel: '116111', url: 'https://www.bris.se' },
  { title: 'Polisen', text: '114 14 · om något har hänt men det inte är akut', tel: '11414' },
  { title: '1177', text: 'Om du har frågor om hälsa eller mår dåligt', tel: '1177', url: 'https://www.1177.se' },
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
  { title: 'Anhöriglinjen', text: '0200-23 95 00 · för dig som är anhörig', tel: '0200239500' },
  { title: 'Hjälplinjen för anhöriga', text: '90390 · om någon över 18 har psykisk ohälsa eller självmordstankar', tel: '90390' },
  { title: 'Föräldralinjen (Mind)', text: '020-85 20 00 · för föräldrar och vuxna som oroar sig för unga', tel: '020852000' },
  { title: 'BRIS för vuxna', text: '0771-50 50 50 · om du är orolig för ett barn', tel: '0771505050' },
  { title: 'SPES', text: '020-18 18 00 · för dig som har förlorat någon genom självmord', tel: '020181800' },
];

// Platser att hitta gemenskap och träffa andra.
export const COMMUNITY: Helpline[] = [
  { title: 'Röda Korset', text: 'Mötesplatser, samtalsgrupper och volontäruppdrag', url: 'https://www.rodakorset.se' },
  { title: 'Mind', text: 'Information, stöd och engagemang kring psykisk hälsa', url: 'https://mind.se' },
  { title: '1177 om psykisk hälsa', text: 'Råd om ensamhet, kris och var du kan få stöd', url: 'https://www.1177.se/liv--halsa/psykisk-halsa/' },
];
