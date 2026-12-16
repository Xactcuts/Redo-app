// Sökningen på startsidan – det som inte går att läsa ur befintliga data (src/search/searchIndex.ts).
// Skärmar på startsidan, ämnen i Psykisk ohälsa, väderhändelser, guider i Första hjälpen, artiklar och
// stödlinjer kommer med automatiskt. Här står flikar, skärmar som inte finns på startsidan, extra sökord
// och krisorden. En ny flik eller ett nytt sökord är en rad.
import type { FEATURE_TIER, Route } from '../access/tiers';
import { ACCOUNT_ONLY_ROUTES, ACCOUNTS_ENABLED } from '../auth/accounts';
import type { LINES } from './support';

export type FeatureKey = keyof typeof FEATURE_TIER;

export type SearchTarget = {
  route: Route;
  params?: object;
  title: string;
  text?: string;
  emoji?: string;
  keywords?: string[];
  /** Delen kräver en högre nivå än skärmen (FEATURE_TIER). */
  feature?: FeatureKey;
};

/** Skärmar som aldrig visas i sökningen. Alla andra routes måste finnas i indexet (testas). */
export const SEARCH_EXCLUDED: Route[] = [
  'Login',
  'Home',
  'Upgrade',
  // Vattenplatserna hittas via kommunväljaren i Vatten i kris.
  'Water Site',
  // Skärmar som kräver konto (t.ex. Humördagboken) döljs så länge konton saknas (src/auth/accounts.ts).
  ...(ACCOUNTS_ENABLED ? [] : ACCOUNT_ONLY_ROUTES),
];

/** Krisinnehåll: får ett tillägg vid krisord och visas aldrig som låst. */
export const CRISIS_ROUTES: Route[] = ['Vulnerability', 'Help Someone', 'Crisis Resources', 'Self-Harm'];
export const CRISIS_TOPICS = ['suicidal', 'selfharm'];
export const CRISIS_LINE_KEYS: (keyof typeof LINES)[] = ['r112', 'hjalplinjen', 'sjalvmord'];

/** Skärmar som inte finns på startsidan. */
export const EXTRA_SCREENS: SearchTarget[] = [
  { route: 'Crisis Resources', emoji: '🆘', title: 'Krisresurser', text: 'Akut hjälp och stödlinjer', keywords: ['sos', 'akut hjälp', 'stödlinjer'] },
  { route: 'Self-Harm', emoji: '🩹', title: 'Självskada – stöd och råd', text: 'Tankar på att skada dig själv', keywords: ['skada mig själv', 'skära sig'] },
  { route: 'Mental Health', emoji: '🧠', title: 'Psykisk ohälsa', text: 'Förstå och få hjälp', keywords: ['psykisk hälsa', 'må dåligt', 'mår dåligt'] },
  { route: 'Trail Map', emoji: '🗺️', title: 'Fjällkarta', text: 'Leder, stugor och din position – även utan täckning', keywords: ['karta', 'leder', 'stugor', 'rastskydd'] },
  { route: 'Safe Message', emoji: '✅', title: 'Jag är i säkerhet', text: 'Ett färdigt sms till dina närmaste', keywords: ['sms', 'i säkerhet', 'meddela familjen'] },
  { route: 'Settings', emoji: '⚙️', title: 'Inställningar', text: 'Påminnelser, utseende, data och konto', keywords: ['påminnelser', 'mörkt tema', 'utseende', 'radera data', 'exportera', 'konto'] },
  { route: 'Privacy Policy', emoji: '🔒', title: 'Integritetspolicy', text: 'Så hanterar REDO dina uppgifter', keywords: ['gdpr', 'dataskydd', 'personuppgifter'] },
];

/** Flikar och avsnitt inne i skärmarna. Etiketterna är desamma som i skärmen. */
export const SECTIONS: SearchTarget[] = [
  { route: 'Vulnerability', params: { tab: 'crisis' }, title: 'Krisstöd', text: 'Krisstöd & säkerhetsplan', keywords: ['kris'] },
  { route: 'Vulnerability', params: { tab: 'plan' }, title: 'Min säkerhetsplan', text: 'Krisstöd & säkerhetsplan', keywords: ['säkerhetsplan', 'trygghetsplan'] },
  { route: 'Help Someone', params: { tab: 'suicide' }, title: 'Tankar på självmord – stötta någon', text: 'Hjälp någon annan', keywords: ['orolig för någon'] },
  { route: 'Help Someone', params: { tab: 'pfa' }, title: 'Efter en svår händelse – psykologisk första hjälp', text: 'Hjälp någon annan', keywords: ['psykologisk första hjälp', 'pfa'] },
  { route: 'Self-Help Exercises', params: { exercise: 'breathing' }, title: 'Andningsövning', text: 'Självhjälpsövningar', keywords: ['andas', 'fyrkantsandning', 'panik'] },
  { route: 'Self-Help Exercises', params: { exercise: 'grounding' }, title: 'Jordning', text: 'Självhjälpsövningar', keywords: ['grounding', '5 4 3 2 1'] },
  { route: 'Self-Help Exercises', params: { exercise: 'meditation' }, title: 'Meditation', text: 'Självhjälpsövningar', feature: 'selfHelpMeditation' },
  { route: 'Self-Help Exercises', params: { exercise: 'muscle' }, title: 'Muskelavslappning', text: 'Självhjälpsövningar', keywords: ['avslappning'], feature: 'selfHelpMuscle' },
  { route: 'Substance Abuse', params: { tab: 'track' }, title: 'Logga alkohol', text: 'Alkohol & droger', keywords: ['standardglas', 'dricka'] },
  { route: 'Substance Abuse', params: { tab: 'urge' }, title: 'När suget kommer', text: 'Alkohol & droger', keywords: ['sug', 'begär', 'abstinens'] },
  { route: 'Domestic Violence', params: { tab: 'signs' }, title: 'Tecken på våld', text: 'Våld i nära relationer' },
  { route: 'Domestic Violence', params: { tab: 'plan' }, title: 'Säkerhetsplan vid våld', text: 'Våld i nära relationer' },
  { route: 'Domestic Violence', params: { tab: 'help' }, title: 'Hjälp och stödlinjer vid våld', text: 'Våld i nära relationer' },
  { route: 'Domestic Violence', params: { tab: 'children' }, title: 'Barn som ser våld', text: 'Våld i nära relationer' },
  { route: 'Home Preparedness', params: { tab: 'list' }, title: 'Checklista för hemberedskap', text: 'Hemberedskap', keywords: ['packlista', 'förråd', 'krislåda'] },
  { route: 'Home Preparedness', params: { tab: 'calc' }, title: 'Räkna – mat, vatten och kontanter', text: 'Hemberedskap', keywords: ['matlager', 'kalkylator', 'kalorier'] },
  { route: 'Home Preparedness', params: { tab: 'power' }, title: 'Strömavbrott', text: 'Hemberedskap', keywords: ['el', 'elavbrott', 'strömlöst', 'värme utan el'] },
  { route: 'Home Preparedness', params: { tab: 'water' }, title: 'Vatten och hygien', text: 'Hemberedskap', keywords: ['dricksvatten', 'nödtoalett', 'koka vatten', 'rena vatten'] },
  { route: 'Home Preparedness', params: { tab: 'care' }, title: 'Läkemedel och omsorg', text: 'Hemberedskap', keywords: ['medicin', 'husapotek', 'hjälpmedel'] },
  { route: 'Home Preparedness', params: { tab: 'long' }, title: 'Långvarig kris', text: 'Hemberedskap', keywords: ['betalningar'] },
  { route: 'Home Preparedness', params: { tab: 'war' }, title: 'Larm och krig', text: 'Hemberedskap', keywords: ['krig', 'evakuering', 'evakueringsväska', 'utrymning'] },
  { route: 'Water Crisis', params: { tab: 'map' }, title: 'Karta över vattenplatser', text: 'Vatten i kris', keywords: ['tappställe', 'vattenkiosk', 'nödvatten'] },
  { route: 'Home Fire', params: { tab: 'fire' }, title: 'Om det brinner', text: 'Brand i hemmet', keywords: ['eld', 'rök', 'stekpanna', 'släcka'] },
  { route: 'Home Fire', params: { tab: 'prevent' }, title: 'Förebygg brand', text: 'Brand i hemmet', keywords: ['brandvarnare', 'brandsläckare', 'brandfilt'] },
  { route: 'Home Fire', params: { tab: 'plan' }, title: 'Utrymningsplan', text: 'Brand i hemmet', keywords: ['utrymning'] },
  { route: 'Winter Car', params: { tab: 'kit' }, title: 'Packa bilen', text: 'Bilen på vintern', keywords: ['vinterutrustning'] },
  { route: 'Winter Car', params: { tab: 'event' }, title: 'Om något händer med bilen', text: 'Bilen på vintern', keywords: ['bli stående', 'kolmonoxid'] },
  { route: 'Winter Car', params: { tab: 'before' }, title: 'Innan du åker', text: 'Bilen på vintern', keywords: ['vinterdäck', 'dubbdäck'] },
  { route: 'Winter Car', params: { tab: 'ev' }, title: 'Elbil i kyla', text: 'Bilen på vintern', keywords: ['elbil', 'laddning', 'räckvidd'], feature: 'winterCarEv' },
  { route: 'Road Safety', params: { tab: 'accident' }, title: 'Trafikolycka', text: 'På vägen', keywords: ['bilolycka', 'krock'] },
  { route: 'Road Safety', params: { tab: 'wildlife' }, title: 'Viltolycka', text: 'På vägen', keywords: ['älg', 'rådjur', 'vildsvin', 'viltolycksremsa'] },
  { route: 'Mountain Safety', params: { tab: 'alarm' }, title: 'Larma fjällräddningen', text: 'Fjällsäkerhet', keywords: ['fjällräddning', 'sweref', 'position'] },
  { route: 'Mountain Safety', params: { tab: 'prep' }, title: 'Före turen', text: 'Fjällsäkerhet', keywords: ['packlista fjäll'], feature: 'mountainPrep' },
  { route: 'Mountain Safety', params: { tab: 'advice' }, title: 'Råd i fjällen', text: 'Fjällsäkerhet', keywords: ['lavin', 'väderomslag', 'nödbivack', 'vadning', 'förfrysning'], feature: 'mountainAdvice' },
  { route: 'Lost', params: { tab: 'adult' }, title: 'Gå vilse – vuxen', text: 'Gå vilse', keywords: ['försvunnen'] },
  { route: 'Lost', params: { tab: 'child' }, title: 'Gå vilse – barn', text: 'Gå vilse', keywords: ['barn vilse', 'krama ett träd'] },
  { route: 'Ice Safety', params: { tab: 'ice' }, title: 'Isen', text: 'Isvett', keywords: ['istjocklek', 'kärnis'], feature: 'iceSafety' },
  { route: 'Ice Safety', params: { tab: 'gear' }, title: 'Utrustning på isen', text: 'Isvett', keywords: ['isdubbar', 'ispik'], feature: 'iceSafety' },
  { route: 'Ice Safety', params: { tab: 'fall' }, title: 'Om du går igenom isen', text: 'Isvett', keywords: ['genom isen', 'vak'] },
  { route: 'Ice Safety', params: { tab: 'help' }, title: 'Hjälpa någon på isen', text: 'Isvett' },
  { route: 'Child Support', params: { tab: 'call' }, title: 'Ring – för barn och unga', text: 'Stöd för barn och unga' },
  { route: 'Child Support', params: { tab: 'chat' }, title: 'Chatta – för barn och unga', text: 'Stöd för barn och unga' },
  { route: 'Child Support', params: { tab: 'net' }, title: 'Trygg på nätet', text: 'Stöd för barn och unga', keywords: ['nätmobbning', 'mobbning', 'grooming', 'internet'] },
  { route: 'Child Support', params: { tab: 'plan' }, title: 'Min plan – för barn och unga', text: 'Stöd för barn och unga', keywords: ['trygghetsplan'] },
  { route: 'Parent Support', params: { tab: 'talk' }, title: 'Prata med barn om kris', text: 'Barn i kris – för vuxna', keywords: ['prata med barn', 'nyheter'] },
  { route: 'Parent Support', params: { tab: 'grief' }, title: 'Sorg och skilsmässa – barn', text: 'Barn i kris – för vuxna', keywords: ['skilsmässa', 'separation'] },
  { route: 'Parent Support', params: { tab: 'parent' }, title: 'Föräldraläge – orolig för ett barn', text: 'Barn i kris – för vuxna', keywords: ['orosanmälan'] },
  { route: 'Work Safety', params: { tab: 'before' }, title: 'Före arbetet – fem steg', text: 'Före och efter arbetet', keywords: ['briefing'] },
  { route: 'Work Safety', params: { tab: 'after' }, title: 'Efter arbetet – debriefing', text: 'Före och efter arbetet', keywords: ['debriefing'] },
  { route: 'Work Safety', params: { tab: 'tools' }, title: 'Säkerhetsverktyg', text: 'Före och efter arbetet' },
  { route: 'Crisis Management', params: { role: 'fellow' }, title: 'Krisstöd som medmänniska', text: 'Krishantering' },
  { route: 'Crisis Management', params: { role: 'colleague' }, title: 'Krisstöd som kollega', text: 'Krishantering' },
  { route: 'Crisis Management', params: { role: 'manager' }, title: 'Krisstöd som chef', text: 'Krishantering', keywords: ['arbetsgivare', 'afs'], feature: 'crisisManager' },
  { route: 'Report Deviation', params: { tab: 'drone' }, title: 'Drönarobservation', text: 'Rapportera det som avviker', keywords: ['drönare', 'flygobjekt'] },
  { route: 'Report Deviation', params: { tab: 'sea' }, title: 'Till sjöss', text: 'Rapportera det som avviker', keywords: ['kustbevakningen', 'olja', 'utsläpp'] },
  { route: 'Report Deviation', params: { tab: 'recruit' }, title: 'Värvning', text: 'Rapportera det som avviker', keywords: ['säkerhetspolisen', 'säpo', 'spioneri'] },
];

/** Extra sökord för skärmarna på startsidan (TOOL_GROUPS). */
export const SCREEN_KEYWORDS: Partial<Record<Route, string[]>> = {
  Vulnerability: ['kris', 'självmord', 'vill inte leva', 'säkerhetsplan', 'må dåligt'],
  'Help Someone': ['orolig för någon', 'självmord', 'stötta'],
  'First Aid': ['skada', 'olycka', 'stroke', 'hjärtinfarkt'],
  CPR: ['hjärt-lungräddning', 'hjärtstopp', 'hjärtstartare', 'andas inte', 'medvetslös', 'livlös'],
  'Walk Safe': ['trygghetslarm', 'siren', 'gå hem', 'rädd', 'överfall'],
  'ICE Card': ['ice', 'allergi', 'läkemedel', 'blodgrupp'],
  'Mood Tracking': ['humör', 'dagbok', 'mående'],
  'Self-Help Exercises': ['andning', 'meditation', 'avslappning', 'övning'],
  'Stress Management': ['sömn', 'återhämtning'],
  'Educational Resources': ['artiklar', 'läsa'],
  'Safe Circle': ['trygg krets', 'ring mig', 'närstående'],
  Loneliness: ['ensam', 'ensamhet', 'isolering'],
  'Conflict Resolution': ['konflikt', 'bråk', 'gräl'],
  'Substance Abuse': ['alkohol', 'droger', 'missbruk', 'beroende', 'spel', 'nikotin'],
  'Domestic Violence': ['våld', 'misshandel', 'kvinnofrid', 'våld i nära relation', 'slår mig', 'hotar mig'],
  'Family Plan': ['krisplan', 'mötesplats', 'familj'],
  'Home Preparedness': ['beredskap', 'förråd', 'krislåda'],
  'Water Crisis': ['vatten', 'dricksvatten', 'tappställe', 'vattenkiosk', 'nödvatten'],
  'Home Fire': ['brand', 'eld', 'brandvarnare', 'det brinner', 'rök'],
  'Winter Car': ['bil', 'vinter', 'kyla', 'snö', 'elbil'],
  'Natural Hazards': ['väder', 'storm', 'översvämning', 'skogsbrand', 'värmebölja', 'snöoväder', 'fästing', 'tbe'],
  'Road Safety': ['trafik', 'olycka', 'viltolycka', 'krock'],
  Scams: ['bedrägeri', 'bluff', 'bankid', 'lurad', 'phishing'],
  'Mountain Safety': ['fjäll', 'fjällräddning', 'lavin'],
  Lost: ['vilse', 'försvunnen', 'borta'],
  'Sea Rescue': ['sjö', 'båt', 'mayday', 'vhf', 'drunkning'],
  'Ice Safety': ['is', 'skridsko', 'genom isen'],
  'Right Of Access': ['allemansrätt', 'tälta', 'elda', 'eldningsförbud'],
  'Child Support': ['barn', 'unga', 'bris', 'mobbning'],
  'Emotion Exercises': ['känslor', 'känsla'],
  'Parent Support': ['barn', 'förälder', 'sorg', 'skilsmässa'],
  'Leadership Strategies': ['ledarskap', 'chef', 'team'],
  'Work Safety': ['arbete', 'briefing', 'säkerhet på jobbet'],
  'Crisis Management': ['trauma', 'kollega', 'chef'],
  Whistleblower: ['visselblåsare', 'missförhållanden', 'anmäla'],
  Situation: ['läget', 'nyheter', 'flyg', 'krisinformation'],
  'Warning Signals': ['vma', 'hesa fredrik', 'provlarm', 'varningssignal'],
  Shelter: ['skyddsrum', 'stanna inne', 'flyglarm'],
  'Source Criticism': ['desinformation', 'falska nyheter'],
  'Report Deviation': ['drönare', 'tips', 'säpo', 'kustbevakningen', 'värvning'],
  'Total Defence': ['värnplikt', 'civilplikt', 'krigsplacerad'],
  Volunteering: ['frivillig', 'volontär', 'hemvärnet'],
};

/** Extra sökord för ämnena i Psykisk ohälsa (id i TOPICS). */
export const TOPIC_KEYWORDS: Record<string, string[]> = {
  suicidal: ['självmord', 'suicid', 'vill inte leva', 'ta livet av mig', 'vill dö'],
  anxiety: ['ångest', 'oro', 'orolig'],
  worldWorry: ['krig', 'nyheter', 'oro för världen'],
  panic: ['panik', 'panikångest'],
  depression: ['nedstämd', 'deppig', 'ledsen'],
  stress: ['stressad'],
  exhaustion: ['utbränd', 'utmattningssyndrom', 'orkar inte'],
  sleep: ['sömn', 'sova', 'insomni', 'sömnlöshet'],
  selfharm: ['skada mig själv', 'skär mig'],
  eating: ['ätstörning', 'anorexi', 'bulimi', 'hetsätning'],
  trauma: ['ptsd', 'trauma'],
  crisisReactions: ['krisreaktion', 'chock'],
  grief: ['sorg', 'förlust', 'död'],
  loneliness: ['ensam', 'ensamhet'],
  substance: ['alkohol', 'droger', 'beroende', 'missbruk'],
};

/** Extra sökord för väderhändelserna (id i HAZARDS). */
export const HAZARD_KEYWORDS: Record<string, string[]> = {
  storm: ['blåst', 'oväder'],
  flood: ['översvämning', 'högt vatten', 'skyfall'],
  fire: ['skogsbrand', 'brand i skogen', 'eldningsförbud'],
  heat: ['värme', 'hetta'],
  snow: ['snö', 'snöstorm'],
  tick: ['fästing', 'tbe', 'borrelia'],
};

/** Extra sökord för stödlinjerna (nycklar i LINES). */
export const LINE_KEYWORDS: Partial<Record<keyof typeof LINES, string[]>> = {
  hjalplinjen: ['kris', 'prata med någon'],
  sjalvmord: ['självmord', 'mind'],
  kvinnofrid: ['våld', 'misshandel', 'kvinnofrid', 'våld i nära relation'],
  stodMan: ['våld', 'män'],
  stodTrans: ['våld', 'transperson'],
  brottsoffer: ['brott', 'brottsoffer'],
  spes: ['efterlevande', 'självmord'],
  alkohol: ['alkohol'],
  drog: ['droger', 'narkotika'],
  sluta: ['rökning', 'snus', 'nikotin'],
  spel: ['spel', 'spelberoende'],
  gift: ['förgiftning', 'gift'],
  friskfri: ['ätstörning'],
  narstaende: ['ätstörning', 'anhörig'],
  anhorig: ['anhörig'],
  bris: ['barn', 'unga'],
  brisVuxen: ['orolig för ett barn'],
  aldre: ['äldre', 'pensionär'],
  foraldra: ['förälder', 'orolig för ett barn'],
  polisen: ['polis', 'anmäla'],
  info11313: ['information', 'allvarlig händelse'],
};

// GRANSKA (klinisk kompetens): krisorden avgör när 112 och Hjälplinjen visas överst i sökningen.
// Godkända av ägaren 2026-12-14. Jämförs utan å, ä och ö.
export const CRISIS_WORDS = {
  suicide: ['självmord', 'självmordstankar', 'suicid', 'ta livet av mig', 'ta mitt liv', 'vill inte leva', 'orkar inte leva', 'vill dö', 'döda mig själv', 'inte vara kvar'],
  selfHarm: ['skada mig själv', 'självskada', 'skär mig'],
  violence: ['våld', 'misshandel', 'slår mig', 'hotar mig', 'hotad', 'våldtäkt', 'övergrepp'],
  acute: ['akut', 'nödläge', 'nödsituation', 'ambulans', '112', 'det brinner', 'hjärtstopp', 'andas inte', 'medvetslös'],
};

/**
 * Diskret läge (modul 40): när Våld i nära relationer är dolt på startsidan visas det och Kvinnofridslinjen
 * i sökningen bara när frågan innehåller något av de här orden, aldrig som en bredare träff (beslut 2026-12-14).
 */
export const DV_WORDS = ['våld', 'misshandel', 'slår mig', 'hotar mig', 'hotad', 'våldtäkt', 'övergrepp', 'kvinnofrid', 'våld i nära relation'];
