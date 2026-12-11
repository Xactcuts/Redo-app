// Hitta din roll – frivilliga organisationer där man kan göra skillnad i kris och vardag.
//
// Underlag (kontrollerat 2026-12-02):
// - Regeringen, pressmeddelande jan 2026: 18 frivilliga försvarsorganisationer (FFO) med omkring 380 000 medlemmar.
// - Sveriges Civilförsvarsförbund (civil.se), "18 Frivilliga försvarsorganisationer" (mars 2024) – namn, webbadresser
//   och uppdrag för de 18 FFO:erna.
// - Missing People Sweden (missingpeople.se) – sökarregister och sms-kallelse till sökinsatser.
// - Polisen (polisen.se) – Polisens volontärer och att bli fjällräddare.
// - Svenska Räddningsdrönare (SRD) – presentation vid NEFP-konferens 2021 (liu.se).
//
// GRANSKA innan publicering:
// - Öppna varje länk och kontrollera att adressen fungerar och att texten stämmer. Organisationer byter namn och adress.
//   Särskilt: SRD (källan är från 2021), FPF:s adress och Svenska Försvarsutbildningsförbundets adress.
// - Använd inte organisationernas logotyper utan tillstånd. Påstå inget samarbete som inte finns.
// - Skriv om texterna med egna ord om de ändras – kopiera aldrig organisationernas texter rakt av.

export type Skill =
  | 'tid'
  | 'dronare'
  | 'hund'
  | 'bat'
  | 'fordon'
  | 'mc'
  | 'radio'
  | 'vard'
  | 'stab'
  | 'flyg'
  | 'teknik'
  | 'djur';

export const SKILLS: { id: Skill; label: string; emoji: string }[] = [
  { id: 'tid', label: 'Tid och vilja att hjälpa', emoji: '🙋' },
  { id: 'dronare', label: 'Drönare (med drönarkort)', emoji: '🛸' },
  { id: 'hund', label: 'Hund', emoji: '🐕' },
  { id: 'bat', label: 'Båt eller sjövana', emoji: '⛵' },
  { id: 'fordon', label: 'Körkort, bil eller tunga fordon', emoji: '🚙' },
  { id: 'mc', label: 'MC, snöskoter eller terrängfordon', emoji: '🏍️' },
  { id: 'radio', label: 'Radio och samband', emoji: '📻' },
  { id: 'vard', label: 'Vård, första hjälpen eller krisstöd', emoji: '🩹' },
  { id: 'stab', label: 'Organisera, leda, dokumentera', emoji: '📋' },
  { id: 'flyg', label: 'Flyg eller fallskärm', emoji: '✈️' },
  { id: 'teknik', label: 'Bygg, teknik eller ingenjör', emoji: '🛠️' },
  { id: 'djur', label: 'Djur och lantbruk', emoji: '🐄' },
];

export type OrgCategory = 'search' | 'water' | 'defence' | 'everyday';

export const CATEGORIES: { id: OrgCategory; title: string; text: string }[] = [
  { id: 'search', title: 'Leta efter försvunna', text: 'Varje år försvinner människor – ofta äldre, barn eller någon som mår dåligt. Frivilliga gör stor skillnad i sökandet.' },
  { id: 'water', title: 'Till sjöss och vid vatten', text: 'Frivilliga sjöräddare och livräddare finns längs kuster och sjöar i hela landet.' },
  { id: 'defence', title: 'Totalförsvaret', text: 'Sverige har 18 frivilliga försvarsorganisationer som utbildar frivilliga till det civila och militära försvaret.' },
  { id: 'everyday', title: 'I vardagen', text: 'Stöd människor nära dig – i din kommun, på gatan eller i telefon.' },
];

export type VolunteerOrg = {
  id: string;
  name: string;
  short?: string;
  category: OrgCategory;
  /** Vad man gör som frivillig – kort, med egna ord. */
  text: string;
  /** Hur man kommer igång. */
  howToStart: string;
  /** Organisationens webbplats. Saknas den visas ingen knapp. */
  url?: string;
  skills: Skill[];
  /** true = en av de 18 frivilliga försvarsorganisationerna. */
  ffo?: boolean;
  /** Minsta ålder om organisationen anger en. */
  minAge?: number;
};

export const ORGS: VolunteerOrg[] = [
  // ---- Leta efter försvunna ----
  {
    id: 'missing-people',
    name: 'Missing People Sweden',
    category: 'search',
    text: 'Hjälper anhöriga och polis att organisera sökinsatser efter försvunna personer. Frivilliga går skallgång i kedja och söker av område för område.',
    howToStart: 'Anmäl dig till sökarregistret. När någon försvinner nära dig får du ett sms med kallelse och instruktioner.',
    url: 'https://www.missingpeople.se',
    skills: ['tid', 'dronare', 'hund', 'bat'],
  },
  {
    id: 'srd',
    name: 'Svenska Räddningsdrönare',
    short: 'SRD',
    category: 'search',
    text: 'Ideell förening där drönarpiloter söker efter försvunna personer och djur. Piloter nära den försvunnes sista kända plats larmas.',
    howToStart: 'Du behöver vara registrerad drönaroperatör hos Transportstyrelsen och ha drönarkort. Kontakta föreningen för att bli pilot.',
    url: 'https://srd.nu', // GRANSKA: kontrollera att föreningen och adressen är aktuella
    skills: ['dronare'],
  },
  {
    id: 'fjallraddning',
    name: 'Fjällräddningen (Polisen)',
    category: 'search',
    text: 'Frivilliga fjällräddare söker och räddar människor i fjällen på uppdrag av Polisen.',
    howToStart: 'Kontakta den lokala fjällräddningsgruppen där du bor. Du ska ha fyllt 18 och känna området väl. Polisen beslutar om antagning.',
    url: 'https://polisen.se/lagar-och-regler/polisens-forordnanden/arbeta-som-fjallraddare/att-bli-fjallraddare/',
    skills: ['tid', 'mc', 'hund'],
    minAge: 18,
  },
  {
    id: 'ffk',
    name: 'Frivilliga Flygkåren',
    short: 'FFK',
    category: 'search',
    text: 'Ställer flygplan och besättningar till samhällets förfogande, bland annat för eftersök, skogsbrandsbevakning och spaning.',
    howToStart: 'Bli medlem och gå organisationens utbildningar. Även markpersonal behövs.',
    url: 'https://www.ffk.se',
    skills: ['flyg', 'radio', 'stab'],
    ffo: true,
  },
  {
    id: 'brukshund',
    name: 'Svenska Brukshundklubben',
    short: 'SBK',
    category: 'search',
    text: 'Utbildar räddningshundar med förare åt räddningstjänst och sjöräddning, och hundförare åt Försvarsmakten.',
    howToStart: 'Kontakta en lokal brukshundklubb och fråga om utbildning till räddningshundekipage.',
    url: 'https://www.brukshundklubben.se',
    skills: ['hund'],
    ffo: true,
  },

  // ---- Till sjöss och vid vatten ----
  {
    id: 'ssrs',
    name: 'Sjöräddningssällskapet',
    short: 'SSRS',
    category: 'water',
    text: 'Frivilliga sjöräddare bemannar räddningsstationer längs kust och stora sjöar och rycker ut dygnet runt.',
    howToStart: 'Kontakta en sjöräddningsstation nära dig. Det finns även roller i land.',
    url: 'https://www.sjoraddning.se',
    skills: ['bat', 'vard', 'radio'],
  },
  {
    id: 'sls',
    name: 'Svenska Livräddningssällskapet',
    short: 'SLS',
    category: 'water',
    text: 'Arbetar för att förebygga drunkning – med livräddare, simkunnighet och isvett.',
    howToStart: 'Gå en kurs i livräddning eller bli medlem i en lokal livräddningsförening.',
    url: 'https://www.svenskalivraddningssallskapet.se', // GRANSKA
    skills: ['tid', 'vard', 'bat'],
  },
  {
    id: 'sjovarnskaren',
    name: 'Sjövärnskårernas Riksförbund',
    short: 'SVK',
    category: 'water',
    text: 'Bidrar med fartyg och besättningar vid kris – sjötransporter, oljeskydd, sjöövervakning och sjöräddning.',
    howToStart: 'Bli medlem i en lokal sjövärnskår och gå utbildning.',
    url: 'https://www.sjovarnskaren.se',
    skills: ['bat', 'radio'],
    ffo: true,
  },

  // ---- Totalförsvaret ----
  {
    id: 'civil',
    name: 'Sveriges Civilförsvarsförbund – Frivilliga resursgrupper',
    short: 'FRG',
    category: 'defence',
    text: 'Frivilliga resursgrupper stöttar kommunen vid kriser, till exempel vid evakuering, information och medmänskligt stöd.',
    howToStart: 'Fråga din kommun eller Civilförsvarsförbundet om det finns en FRG där du bor.',
    url: 'https://www.civil.se',
    skills: ['tid', 'vard', 'stab'],
    ffo: true,
  },
  {
    id: 'rodakorset',
    name: 'Svenska Röda Korset',
    short: 'SRK',
    category: 'defence',
    text: 'Utbildar frivilliga första hjälpare och krisstödjare, och sprider kunskap om humanitär rätt.',
    howToStart: 'Anmäl dig som volontär hos Röda Korset i din kommun.',
    url: 'https://www.rodakorset.se',
    skills: ['tid', 'vard'],
    ffo: true,
  },
  {
    id: 'lottakaren',
    name: 'Svenska Lottakåren',
    short: 'SLK',
    category: 'defence',
    text: 'Utbildar ledare och stabsassistenter som stöttar med stabsarbete, information och dokumentation.',
    howToStart: 'Bli medlem och gå grundutbildning.',
    url: 'https://www.svenskalottakaren.se',
    skills: ['stab', 'tid'],
    ffo: true,
  },
  {
    id: 'fro',
    name: 'Frivilliga Radioorganisationen',
    short: 'FRO',
    category: 'defence',
    text: 'Utbildar personal till samband och ledningsstöd för Försvarsmakten och samhällets krisberedskap.',
    howToStart: 'Bli medlem i en lokal FRO-avdelning.',
    url: 'https://www.fro.se',
    skills: ['radio', 'teknik'],
    ffo: true,
  },
  {
    id: 'fak',
    name: 'Frivilliga Automobilkårernas Riksförbund',
    short: 'FAK',
    category: 'defence',
    text: 'Utbildar förare för tung trafik vid kris, med kurser som bandvagn, snöskoter och motorsåg.',
    howToStart: 'Bli medlem och gå förarutbildning.',
    url: 'https://www.fak.se',
    skills: ['fordon', 'mc'],
    ffo: true,
  },
  {
    id: 'bilkaren',
    name: 'Sveriges Bilkårers Riksförbund',
    category: 'defence',
    text: 'Utbildar fordonsförare och logistiker och kan bidra med personal till staber inom transport och logistik.',
    howToStart: 'Bli medlem i en lokal bilkår.',
    url: 'https://www.bilkaren.se',
    skills: ['fordon', 'stab'],
    ffo: true,
  },
  {
    id: 'fmck',
    name: 'Frivilliga Motorcykelkårernas Riksförbund',
    short: 'FMCK',
    category: 'defence',
    text: 'Utbildar MC-, snöskoter- och terrängförare för totalförsvaret, främst MC-ordonnanser.',
    howToStart: 'Bli medlem i en lokal MC-kår.',
    url: 'https://www.fmck.se',
    skills: ['mc'],
    ffo: true,
  },
  {
    id: 'forsvarsutbildarna',
    name: 'Svenska Försvarsutbildningsförbundet',
    category: 'defence',
    text: 'Utbildar bland annat inom kommunikation, hälsoskydd och farliga ämnen, och sjukvårdspersonal till Hemvärnet.',
    howToStart: 'Bli medlem och välj utbildning.',
    url: 'https://www.forsvarsutbildarna.se', // GRANSKA
    skills: ['vard', 'tid'],
    ffo: true,
  },
  {
    id: 'fpf',
    name: 'Försvarets Personaltjänstförbund',
    short: 'FPF',
    category: 'defence',
    text: 'Utbildar personalbefäl och personalvårdsbefäl till Hemvärnet och Försvarsmakten.',
    howToStart: 'Bli medlem och gå utbildning.',
    // KONTROLLERA: hitta FPF:s aktuella webbplats. Den tidigare adressen gick till ett fastighetsbolag, och
    // adressen i källan finns inte (kontrollerat 2026-12-11). Utan url visas ingen knapp till webbplatsen.
    skills: ['stab', 'vard'],
    ffo: true,
  },
  {
    id: 'iir',
    name: 'Insatsingenjörernas Riksförbund',
    short: 'IIR',
    category: 'defence',
    text: 'Samlar ingenjörer och specialister som kan hjälpa till vid störningar i byggnader och infrastruktur.',
    howToStart: 'Bli medlem om du har teknisk eller byggbakgrund.',
    url: 'https://www.insatsingenjorerna.se',
    skills: ['teknik'],
    ffo: true,
  },
  {
    id: 'fvrf',
    name: 'Flygvapenfrivilligas Riksförbund',
    short: 'FVRF',
    category: 'defence',
    text: 'Utbildar personal som förstärker civila och militära flygplatser.',
    howToStart: 'Bli medlem och gå utbildning.',
    url: 'https://www.flygvapenfrivilliga.se',
    skills: ['flyg', 'stab', 'fordon'],
    ffo: true,
  },
  {
    id: 'sff',
    name: 'Svenska Fallskärmsförbundet',
    short: 'SFF',
    category: 'defence',
    text: 'Utbildar ledare och ansvarar för civil fallskärmsverksamhet.',
    howToStart: 'Kontakta en fallskärmsklubb.',
    url: 'https://www.sff.se',
    skills: ['flyg'],
    ffo: true,
  },
  {
    id: 'blastjarnan',
    name: 'Svenska Blå Stjärnan',
    short: 'SBS',
    category: 'defence',
    text: 'Utbildar i djurhantering inom lantbruket, till exempel smittskydd, och kan assistera veterinärer vid kris.',
    howToStart: 'Bli medlem och gå utbildning.',
    url: 'https://www.svenskablastjarnan.se',
    skills: ['djur'],
    ffo: true,
  },
  {
    id: 'pistolskytte',
    name: 'Svenska Pistolskytteförbundet',
    short: 'SPSF',
    category: 'defence',
    text: 'Utbildar skytteinstruktörer och personal till ammunitions- och drivmedelsgrupper för Försvarsmakten.',
    howToStart: 'Kontakta en pistolskytteklubb.',
    url: 'https://www.pistolskytteforbundet.se',
    skills: ['tid'],
    ffo: true,
  },
  {
    id: 'skyttesport',
    name: 'Svenska Skyttesportförbundet',
    short: 'SvSF',
    category: 'defence',
    text: 'Utbildar skytteinstruktörer som används i Försvarsmaktens grundutbildning.',
    howToStart: 'Kontakta en skytteförening.',
    url: 'https://www.skyttesport.se',
    skills: ['tid'],
    ffo: true,
  },
  {
    id: 'hemvarnet',
    name: 'Hemvärnet',
    category: 'defence',
    text: 'Hemvärnet är en del av Försvarsmakten där frivilliga skyddar och bevakar viktiga platser i sin egen region.',
    howToStart: 'Ansök via Hemvärnets webbplats. Det finns krav på ålder, hälsa och utbildning.',
    url: 'https://www.hemvarnet.se', // GRANSKA
    skills: ['tid', 'fordon', 'radio', 'vard'],
    minAge: 18,
  },

  // ---- I vardagen ----
  {
    id: 'polisvolontar',
    name: 'Polisens volontärer',
    category: 'everyday',
    text: 'Volontärer hjälper polisen i det lokala brottsförebyggande arbetet och med stöd till brottsoffer.',
    howToStart: 'Kontakta polisen i din region. Efter urval får du en kortare grundutbildning. Du ska ha fyllt 18.',
    url: 'https://polisen.se/volontar',
    skills: ['tid'],
    minAge: 18,
  },
];

/** Organisationer som passar de förmågor användaren har bockat i, flest träffar först. */
export function suggestOrgs(selected: Skill[]): VolunteerOrg[] {
  if (selected.length === 0) return ORGS;
  return ORGS.map((o) => ({ o, hits: o.skills.filter((s) => selected.includes(s)).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.o);
}

export const INTRO =
  'Du har gjort dig redo. Vill du göra mer? Sverige behöver människor som ställer upp – när någon försvinner, när krisen kommer eller i vardagen. Bocka i vad du kan bidra med, så visar vi var du gör störst skillnad.';

export const DISCLAIMER =
  'REDO har inget samarbete med organisationerna om inget annat anges. Uppgifterna kontrollerades 2026-12-02 – läs alltid organisationens egen webbplats.';
