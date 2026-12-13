import type { ToolLink } from './articles';
import {
  CHILD_CALL_LINES,
  HELPLINES,
  RELATIVE_LINES,
  SUBSTANCE_LINES,
  SUPPORT_LIST_URL,
  VIOLENCE_LINES,
  type Helpline,
} from './support';
import * as WORLD from './worldWorry';

// Fördjupad översikt över vanliga former av psykisk ohälsa.
// Texterna är skrivna med egna ord utifrån bl.a. 1177 Vårdguiden (kontrollerat november 2026, BRIS öppettider 2026-12-13)
// och vedertagen kunskap. Allmän information – inte diagnoser. Låt någon med klinisk kunskap granska.

export type Myth = { myth: string; fact: string };
export type Source = { title: string; url: string };

export type Topic = {
  id: string;
  emoji: string;
  title: string;
  summary: string;
  urgent?: boolean;
  about: string[];
  signs: string[];
  causes: string[];
  treatment: string[];
  myths: Myth[];
  youth: string[];
  relatives: string[];
  tools: ToolLink[];
  articleId?: string;
  seekHelp: string[];
  lines: Helpline[];
  sources: Source[];
  extraLinks?: { title: string; text: string; url: string }[];
  /** Egna avsnitt efter "Det här kan du göra nu" (t.ex. Oro för omvärlden). */
  sections?: { title: string; items: string[] }[];
  /** Visa alltid knappar för 90101 och 112 under "Sök hjälp". */
  callButtons?: boolean;
};

const line = (list: Helpline[], title: string) => list.find((l) => l.title === title)!;
const L = {
  sjalvmord: line(HELPLINES, 'Självmordslinjen'),
  hjalplinjen: line(HELPLINES, 'Hjälplinjen'),
  medmanniska: line(HELPLINES, 'Jourhavande medmänniska'),
  bris: line(CHILD_CALL_LINES, 'BRIS'),
  r1177: line(HELPLINES, '1177'),
  anhorig: line(RELATIVE_LINES, 'Anhöriglinjen'),
  hjalpAnhorig: line(RELATIVE_LINES, 'Hjälplinjen för anhöriga'),
  foraldra: line(RELATIVE_LINES, 'Föräldralinjen (Mind)'),
  brisVuxen: line(RELATIVE_LINES, 'BRIS för vuxna'),
  spes: line(RELATIVE_LINES, 'SPES'),
  alkohol: line(SUBSTANCE_LINES, 'Alkoholhjälpen'),
  drog: line(SUBSTANCE_LINES, 'Droghjälpen'),
  spel: line(SUBSTANCE_LINES, 'Stödlinjen för spelare och anhöriga'),
  brottsoffer: line(VIOLENCE_LINES, 'Brottsofferjouren'),
  kvinnofrid: line(VIOLENCE_LINES, 'Kvinnofridslinjen'),
  friskfri: { title: 'Frisk och Fri', text: '020-20 80 18 · stöd vid ätstörning – chatt, mejl och telefon', tel: '020208018', url: 'https://www.friskfri.se' } as Helpline,
  friskfriAnhorig: { title: 'Frisk och Fri för anhöriga', text: '0200-12 50 85 · för dig som är anhörig', tel: '0200125085', url: 'https://www.friskfri.se' } as Helpline,
};

const S1177 = 'https://www.1177.se';
const SOURCES = {
  stod: { title: '1177: Stödlinjer på telefon och chatt', url: SUPPORT_LIST_URL },
  sokaVard: { title: '1177: Söka vård för psykiska besvär', url: `${S1177}/liv--halsa/psykisk-halsa/att-soka-stod-och-hjalp/soka-psykiatrisk-vard/` },
};

export const TOPICS: Topic[] = [
  {
    id: 'suicidal',
    emoji: '🆘',
    title: 'Självmordstankar',
    summary: 'När det känns som att du inte orkar leva',
    urgent: true,
    about: [
      'Tankar på att inte vilja leva kan komma när smärtan känns större än förmågan att stå ut. Många som har haft sådana tankar har fått hjälp och mår bra i dag.',
      'Tankarna går ofta över, men kan komma tillbaka. De är ett tecken på att du behöver stöd nu – inte ett tecken på att du är svag.',
    ],
    signs: [
      'Tankar på att det vore bättre om du inte fanns',
      'Att planera hur eller när',
      'Att känna sig som en börda för andra',
      'Att ta farväl eller ge bort saker',
      'Att plötsligt verka lugn efter en svår period',
    ],
    causes: [
      'Självmordstankar hänger ofta ihop med depression eller stark ångest.',
      'Kriser som förluster, separationer, mobbning, ekonomiska problem eller våld kan utlösa dem.',
      'Alkohol och droger ökar risken för allvarliga självmordstankar och impulsiva handlingar.',
    ],
    treatment: [
      'Akut: psykiatrisk akutmottagning eller 112. Du behöver inte klara det själv.',
      'På längre sikt: behandling av det som ligger bakom, till exempel depression, och en säkerhetsplan som du gör tillsammans med vården.',
      'Att prata om tankarna minskar ofta trycket.',
    ],
    myths: [
      { myth: 'Att fråga om självmord kan ge någon idén.', fact: 'Fel. Att fråga rakt ut ökar inte risken – det kan vara en lättnad att få prata om det.' },
      { myth: 'Den som pratar om självmord gör det inte.', fact: 'Fel. Många som tar sitt liv har berättat om tankarna innan. Ta det alltid på allvar.' },
      { myth: 'Det går inte att hjälpa någon som har bestämt sig.', fact: 'Fel. Självmordskriser går ofta över, och stöd i rätt stund räddar liv.' },
    ],
    youth: [
      'Är du under 18 kan du prata med BRIS (116 111) anonymt och gratis. BRIS har öppet varje dag, även på natten.',
      'Berätta för en vuxen du litar på – en förälder, lärare, skolkurator eller skolsköterska.',
    ],
    relatives: [
      'Fråga rakt ut: "Tänker du på att ta ditt liv?" Lyssna utan att döma.',
      'Lämna inte personen ensam om du är orolig för hens säkerhet just nu. Ring 112 vid akut fara.',
      'Hjälp personen att få kontakt med vården och följ gärna med.',
      'Ta hand om dig själv efteråt – Hjälplinjen för anhöriga (90390) finns för dig.',
    ],
    tools: [
      { label: 'Akut hjälp och SOS', route: 'Crisis Resources' },
      { label: 'Min säkerhetsplan', route: 'Vulnerability', params: { tab: 'plan' } },
      { label: 'Fyrkantsandning', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
      { label: 'Orolig för någon annan?', route: 'Help Someone' },
      { label: 'Så hjälper du någon (första hjälpen)', route: 'First Aid' },
    ],
    seekHelp: [
      'Är du i fara just nu – ring 112.',
      'Har du allvarliga tankar eller planer – åk till en psykiatrisk akutmottagning.',
      'Ring Självmordslinjen 90101 (telefon och chatt) eller Hjälplinjen 90 390.',
      'Berätta för någon du litar på och be hen stanna hos dig.',
    ],
    lines: [L.sjalvmord, L.hjalplinjen, L.medmanniska, L.bris, L.spes],
    sources: [
      { title: '1177: Självmordstankar', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/sjalvmordstankar/` },
      { title: '1177: Psykisk livräddning – så hjälper du någon', url: `${S1177}/olyckor--skador/akuta-rad---forsta-hjalpen/psykisk-livraddning---sa-kan-du-hjalpa-nagon-som-mar-daligt/` },
      { title: 'Mind – Självmordslinjen', url: 'https://mind.se' },
      SOURCES.stod,
    ],
  },
  {
    id: 'anxiety',
    emoji: '🌪️',
    title: 'Ångest och oro',
    summary: 'När oron tar över och kroppen larmar',
    about: [
      'Ångest är en stark oro eller rädsla som känns tydligt i kroppen – hjärtklappning, tryck över bröstet, spänningar och snurrande tankar. Den är obehaglig men inte farlig.',
      'Ångest blir ett problem när den kommer ofta, är stark eller begränsar livet. Då kan det vara ett ångestsyndrom, till exempel generaliserat ångestsyndrom (GAD) där man oroar sig nästan varje dag för att något hemskt ska hända.',
    ],
    signs: [
      'Ständig oro som är svår att stänga av',
      'Rastlöshet, irritation och svårt att fatta beslut',
      'Spänningar, hjärtklappning eller magbesvär',
      'Svårt att koppla av eller sova',
      'Att undvika situationer som väcker oro',
    ],
    causes: [
      'Ärftlighet och personlighet spelar in – vissa är känsligare för stress.',
      'Påfrestningar som stress, kriser, sjukdom eller svåra upplevelser.',
      'Undvikande håller liv i ångesten: det som undviks känns farligare med tiden.',
      'Koffein, alkohol och sömnbrist kan förstärka ångest.',
    ],
    treatment: [
      'Kognitiv beteendeterapi (KBT) har god effekt och är ofta förstahandsval. KBT finns också via internet.',
      'Läkemedel kan användas, ensamt eller tillsammans med KBT.',
      'Fysisk aktivitet rekommenderas vid alla former av ångest.',
      'Egenvård: regelbunden sömn, mindre koffein och alkohol, andningsövningar och att gradvis närma sig det man undviker.',
    ],
    myths: [
      { myth: 'Ångest kan göra att man blir galen eller dör.', fact: 'Ångest är obehaglig men inte farlig. Kroppens larm går över av sig självt.' },
      { myth: 'Det bästa är att undvika det som ger ångest.', fact: 'Undvikande ger lättnad för stunden men gör ofta ångesten större på sikt.' },
    ],
    youth: [
      'Oro och ångest är vanligt bland unga. Prata med skolkuratorn, skolsköterskan eller ungdomsmottagningen.',
      'KBT är den rekommenderade behandlingen vid ångest hos barn och unga.',
    ],
    relatives: [
      'Visa förståelse, men hjälp inte personen att undvika allt – uppmuntra små steg framåt.',
      'Föräldralinjen (020-85 20 00) ger stöd till dig som oroar dig för en ung person.',
    ],
    tools: [
      { label: 'Fyrkantsandning', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
      { label: 'Jordning 5-4-3-2-1', route: 'Self-Help Exercises', params: { exercise: 'grounding' } },
      { label: 'Tid för oro och stresskollen', route: 'Stress Management' },
    ],
    articleId: 'anxiety',
    seekHelp: [
      'Om oron påverkar skola, jobb, sömn eller relationer.',
      'Om du börjar undvika allt fler saker.',
      'Kontakta vårdcentralen, en psykiatrisk öppenvårdsmottagning eller ring 1177.',
    ],
    lines: [L.r1177, L.hjalplinjen, L.medmanniska, L.bris],
    sources: [
      { title: '1177: Ångest', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/` },
      { title: '1177: Generaliserat ångestsyndrom (GAD)', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/generaliserat-angestsyndrom---gad/` },
      { title: '1177: Att vara orolig', url: `${S1177}/liv--halsa/psykisk-halsa/att-vara-orolig/` },
      { title: '1177: Ångest och fobier hos barn och tonåringar', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/angest-och-fobier-hos-barn-och-tonaringar/` },
    ],
  },
  {
    // Modul 33. Text i src/data/worldWorry.ts – GRANSKA: klinisk granskning (psykolog/sjuksköterska) innan publicering.
    id: 'worldWorry',
    emoji: '🌍',
    title: 'Oro för omvärlden',
    summary: 'När nyheter om krig och kriser skapar ångest',
    about: [WORLD.INTRO],
    signs: [],
    causes: [],
    treatment: [],
    myths: [],
    youth: [],
    relatives: [],
    tools: [
      { label: 'Prata med barn om kris', route: 'Parent Support', params: { tab: 'talk' } },
      { label: 'Andas med mig', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
      { label: 'Gör en sak från beredskapslistan', route: 'Home Preparedness', params: { tab: 'list' } },
    ],
    sections: [
      { title: 'Det här kan hjälpa', items: WORLD.WHAT_HELPS },
      { title: WORLD.WORRY_TIME.title, items: [WORLD.WORRY_TIME.text] },
    ],
    seekHelp: WORLD.SEEK_HELP,
    callButtons: true,
    lines: [L.sjalvmord, L.medmanniska, L.r1177],
    sources: [
      { title: '1177: Att vara orolig', url: `${S1177}/liv--halsa/psykisk-halsa/att-vara-orolig/` },
      { title: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se' },
      { title: 'Myndigheten för psykologiskt försvar', url: 'https://www.mpf.se' },
    ],
  },
  {
    id: 'panic',
    emoji: '💓',
    title: 'Panikattacker',
    summary: 'Plötslig, mycket stark rädsla',
    about: [
      'En panikattack är en plötslig våg av intensiv rädsla. Hjärtat rusar, det kan kännas svårt att andas, man kan må illa, darra eller känna att man ska svimma eller dö.',
      'Attacken går över av sig själv, oftast inom några minuter. Har du haft flera attacker och oroar dig för nästa kan det vara paniksyndrom – det går att behandla.',
    ],
    signs: [
      'Plötslig hjärtklappning och andnöd',
      'Yrsel, illamående, darrningar eller svettningar',
      'Rädsla för att dö, svimma eller tappa kontrollen',
      'Oro för att få en ny attack',
      'Att undvika platser där en attack har kommit',
    ],
    causes: [
      'Kroppens larmsystem går igång utan verklig fara, ofta efter en tid av stress.',
      'Rädslan för kroppens signaler kan förstärka attacken – en ond cirkel.',
    ],
    treatment: [
      'KBT är förstahandsbehandling vid paniksyndrom. Man lär sig förstå attackerna och sluta undvika.',
      'Läkemedel kan vara ett andrahandsval.',
      'Under en attack: andas lugnt, påminn dig om att det går över och försök stanna kvar i situationen.',
    ],
    myths: [
      { myth: 'En panikattack kan ge hjärtinfarkt.', fact: 'Panikattacker är inte farliga för hjärtat – men sök vård första gången för att utesluta andra orsaker.' },
      { myth: 'Man ska lämna platsen direkt.', fact: 'Att stanna kvar visar kroppen att det inte är farligt, och attackerna blir ofta svagare med tiden.' },
    ],
    youth: ['Prata med skolsköterskan eller ungdomsmottagningen. Panikattacker hos unga går att behandla.'],
    relatives: [
      'Var lugn och tala lugnt. Andas långsamt tillsammans. Säg inte "lugna ner dig".',
      'Uppmuntra till behandling om attackerna återkommer.',
    ],
    tools: [
      { label: 'Jordning 5-4-3-2-1', route: 'Self-Help Exercises', params: { exercise: 'grounding' } },
      { label: 'Fyrkantsandning', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
    ],
    articleId: 'panic',
    seekHelp: [
      'Första gången – särskilt vid bröstsmärta – sök vård för att utesluta andra orsaker (1177, eller 112 vid akuta besvär).',
      'Om attackerna återkommer under minst en månad eller begränsar ditt liv – kontakta vårdcentralen.',
    ],
    lines: [L.r1177, L.hjalplinjen, L.bris],
    sources: [{ title: '1177: Ångest (paniksyndrom)', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/` }],
  },
  {
    id: 'depression',
    emoji: '🌧️',
    title: 'Nedstämdhet och depression',
    summary: 'När glädjen och orken försvinner',
    about: [
      'Alla blir nedstämda ibland, och det brukar gå över. Vid depression håller nedstämdheten i sig nästan varje dag i mer än två veckor, och man tappar intresset för sådant man brukar tycka om.',
      'Depression är mycket vanligt – en stor del av befolkningen drabbas någon gång. Det är en sjukdom som går att behandla.',
    ],
    signs: [
      'Nedstämdhet, tomhet eller trötthet nästan hela tiden',
      'Ingen lust till sådant du brukade tycka om',
      'Förändrad sömn och aptit',
      'Känsla av värdelöshet eller skuld',
      'Svårt att koncentrera sig och fatta beslut',
      'Tankar på döden eller på att inte vilja leva',
    ],
    causes: [
      'Ofta en kombination av ärftlighet, påfrestningar och livshändelser.',
      'Förluster, ensamhet, långvarig stress, sjukdom och konflikter kan utlösa depression.',
      'Alkohol kan förvärra depression och öka risken för självmordstankar.',
    ],
    treatment: [
      'Vid lindrig till måttlig depression: egenvård tillsammans med till exempel KBT eller annan samtalsbehandling, och fysisk aktivitet.',
      'Läkemedel (antidepressiva) kan hjälpa, ofta tillsammans med samtal.',
      'Svår depression behöver bedömas snabbt och behandlas inom specialistpsykiatrin.',
      'Beteendeaktivering: små, konkreta aktiviteter som brukar ge glädje eller mening – även utan lust.',
    ],
    myths: [
      { myth: 'Depression är att vara lite ledsen.', fact: 'Depression påverkar tankar, kropp, sömn och ork – och kräver ofta behandling.' },
      { myth: 'Man ska rycka upp sig.', fact: 'Depression är inte en viljefråga. Stöd och behandling hjälper.' },
      { myth: 'Antidepressiva ändrar personligheten.', fact: 'Rätt behandling hjälper dig att bli mer som dig själv igen. Prata med läkaren om dina frågor.' },
    ],
    youth: [
      'Hos unga kan depression visa sig som irritation, ilska eller att dra sig undan.',
      'Prata med en vuxen, skolkuratorn eller ungdomsmottagningen. BRIS finns på 116 111.',
    ],
    relatives: [
      'Visa att du finns där. Föreslå små gemensamma aktiviteter, som en promenad.',
      'Uppmuntra till kontakt med vården och erbjud dig att följa med.',
      'Är du orolig för självmord – fråga rakt ut och ring 112 vid akut fara.',
    ],
    tools: [
      { label: 'Följ ditt mående i humördagboken', route: 'Mood Tracking' },
      { label: 'Guidad meditation', route: 'Self-Help Exercises', params: { exercise: 'meditation' } },
      { label: 'Små steg mot gemenskap', route: 'Loneliness' },
    ],
    articleId: 'depression',
    seekHelp: [
      'Om det har pågått i mer än två veckor.',
      'Om du har tankar på att inte vilja leva – ring 112 eller Självmordslinjen 90101.',
      'Kontakta vårdcentralen, en psykiatrisk öppenvårdsmottagning eller ring 1177. KBT finns också via internet på 1177.',
    ],
    lines: [L.r1177, L.sjalvmord, L.hjalplinjen, L.medmanniska],
    sources: [
      { title: '1177: Depression', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/depression/depression/` },
      { title: '1177: Nedstämdhet', url: `${S1177}/liv--halsa/psykisk-halsa/nedstamdhet/` },
      { title: '1177: Läkemedel vid depression', url: `${S1177}/undersokning-behandling/behandling-med-lakemedel/lakemedel-utifran-diagnos/lakemedel-vid-depression/` },
      SOURCES.sokaVard,
    ],
  },
  {
    id: 'stress',
    emoji: '🔋',
    title: 'Stress',
    summary: 'När vilan inte längre räcker',
    about: [
      'Kortvarig stress är normal. Problemen kommer när belastningen är hög under lång tid och återhämtningen är för liten.',
      'Pågår stressen länge utan återhämtning kan den leda till utmattningssyndrom – se ämnet Utmattning.',
    ],
    signs: [
      'Trötthet som inte går över med vila',
      'Minnes- och koncentrationssvårigheter',
      'Sömnproblem och irritation',
      'Hjärtklappning, yrsel, värk eller magbesvär',
      'Att inte orka sådant som brukar ge energi',
    ],
    causes: [
      'Långvarigt höga krav – på jobbet, i skolan eller privat – utan tillräcklig återhämtning.',
      'Bristande kontroll över sin situation och svårt att säga nej.',
      'Flera påfrestningar samtidigt, till exempel sjukdom i familjen och hög arbetsbelastning.',
    ],
    treatment: [
      'Vårdcentralen kan bedöma, sjukskriva vid behov och erbjuda samtal eller KBT.',
      'Återhämtningen tar tid och sker ofta stegvis, med anpassad återgång till arbete.',
      'Regelbunden sömn, rörelse, pauser och tid för det som ger energi är grundläggande.',
    ],
    myths: [
      { myth: 'Utmattning drabbar bara de som är svaga.', fact: 'Det drabbar ofta ambitiösa och plikttrogna personer som pressat sig länge.' },
      { myth: 'En semester räcker för att bli frisk.', fact: 'Vid utmattning behövs ofta längre återhämtning och förändringar i vardagen.' },
    ],
    youth: ['Skolstress är vanligt. Prata med mentorn, skolkuratorn eller skolsköterskan om pressen blir för stor.'],
    relatives: ['Hjälp till att avlasta i vardagen och uppmuntra kontakt med vårdcentralen eller företagshälsovården.'],
    tools: [
      { label: 'Stresskollen och återhämtning', route: 'Stress Management' },
      { label: 'Muskelavslappning', route: 'Self-Help Exercises', params: { exercise: 'muscle' } },
      { label: 'Har det gått långt? Läs om utmattning', route: 'Mental Health', params: { topic: 'exhaustion' } },
      { label: 'Hållbart ledarskap', route: 'Leadership Strategies' },
    ],
    articleId: 'sleep',
    seekHelp: [
      'Om du har haft tydliga tecken i mer än ett par veckor, eller om vilan inte hjälper.',
      'Kontakta vårdcentralen, 1177 eller företagshälsovården.',
    ],
    lines: [L.r1177, L.hjalplinjen],
    sources: [
      { title: '1177: Utmattningssyndrom', url: `${S1177}/sjukdomar--besvar/hjarna-och-nerver/utmattningssyndrom/` },
      { title: '1177: Stress', url: `${S1177}/liv--halsa/stresshantering-och-somn/stress/` },
      { title: '1177: Trötthet', url: `${S1177}/liv--halsa/stresshantering-och-somn/trotthet/` },
    ],
  },
  {
    // Fas 3 #17. Underlag (kontrollerat 2026-12-02): 1177 "Utmattningssyndrom" (uppdaterad 2023-03-31).
    // GRANSKA: klinisk kompetens (läkare, psykolog eller sjuksköterska) innan publicering. Formulerat som stöd, inte behandling.
    id: 'exhaustion',
    emoji: '🪫',
    title: 'Utmattning',
    summary: 'När långvarig stress har tagit slut på krafterna',
    about: [
      'Utmattningssyndrom är en samling kroppsliga och psykiska besvär efter långvarig stress eller hög psykisk belastning. Det kallades tidigare utbrändhet.',
      'Det kommer oftast smygande, men ibland plötsligt – det som kallas att gå in i väggen. De allra flesta blir bättre med tiden, men för vissa tar det lång tid, och många är stresskänsliga ett tag efteråt.',
    ],
    signs: [
      'Trötthet som inte går att vila bort',
      'Sömnproblem, irritation och oro',
      'Glömska, svårt att koncentrera sig, planera och prioritera',
      'Hjärtklappning, yrsel, värk, ljudkänslighet eller magbesvär',
      'Nedstämdhet, skuld eller en känsla av att misslyckas',
    ],
    causes: [
      'Hög stress under lång tid – för diagnosen minst ett halvår – utan tillräcklig återhämtning.',
      'Höga krav på jobbet, i studierna eller privat, ofta flera påfrestningar samtidigt.',
      'Att sällan säga nej, och att fortsätta trots varningssignaler.',
    ],
    treatment: [
      'Vårdcentralen gör en bedömning med samtal, frågeformulär, kroppsundersökning och blodprov, för att utesluta andra sjukdomar.',
      'Stödet anpassas efter besvären, till exempel kunskap om stress, råd om levnadsvanor, KBT, samtal med kurator eller psykolog, fysioterapi och ibland läkemedel mot sömnproblem eller depression.',
      'Ibland behövs sjukskrivning en kortare eller längre tid. Återgången till arbetet sker stegvis, och arbetsuppgifterna anpassas efter hur mycket du orkar.',
    ],
    myths: [
      { myth: 'Utmattning drabbar bara de som är svaga.', fact: 'Det drabbar ofta ambitiösa och plikttrogna personer som pressat sig länge.' },
      { myth: 'En semester räcker för att bli frisk.', fact: 'Vid utmattning behövs ofta längre återhämtning och förändringar i vardagen.' },
    ],
    youth: ['Skolstress kan också leda till utmattning. Prata med mentorn eller elevhälsan – skolsköterskan eller kuratorn – om pressen blir för stor.'],
    relatives: [
      'Hjälp till med det du kan och vill, till exempel barn, inköp och ärenden – men låt personen själv avgöra vad hen orkar.',
      'Ta hand om dig själv också. Stödet kan behövas länge.',
    ],
    tools: [
      { label: 'Stresskollen och återhämtning', route: 'Stress Management' },
      { label: 'Muskelavslappning', route: 'Self-Help Exercises', params: { exercise: 'muscle' } },
      { label: 'Andas med mig', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
    ],
    sections: [
      {
        title: 'Det här kan hjälpa',
        items: [
          'Ge dig tid för återhämtning varje dag – vila, rörelse och sådant som ger energi.',
          'Sov ordentligt och ha regelbundna vanor.',
          'Sänk kraven och tacka nej när det blir för mycket.',
          'Lär dig känna igen dina egna varningssignaler.',
          'Beror det på jobbet: prata med din chef, skyddsombudet eller företagshälsovården.',
        ],
      },
    ],
    articleId: 'sleep',
    seekHelp: [
      'Kontakta vårdcentralen om du tror att du har utmattningssyndrom. Tidig hjälp ger ofta snabbare återhämtning.',
      'Har du ett arbete kan du också vända dig till företagshälsovården, och studerar du till elevhälsan eller studenthälsan.',
      'Ring 1177 för råd dygnet runt. Har du tankar på att inte vilja leva – ring Självmordslinjen 90101 eller 112.',
    ],
    lines: [L.r1177, L.hjalplinjen, L.sjalvmord],
    sources: [
      { title: '1177: Utmattningssyndrom', url: `${S1177}/sjukdomar--besvar/hjarna-och-nerver/utmattningssyndrom/` },
      { title: '1177: Stress', url: `${S1177}/liv--halsa/stresshantering-och-somn/stress/` },
    ],
  },
  {
    id: 'sleep',
    emoji: '😴',
    title: 'Sömnproblem',
    summary: 'Svårt att somna eller sova hela natten',
    about: [
      'Det är vanligt och inte farligt att sova dåligt någon enstaka natt. Långvariga sömnbesvär – mer än fyra veckor och minst varannan natt – påverkar dock både mående och ork.',
      'Sömn och psykisk hälsa hänger ihop åt båda håll: dålig sömn gör det svårare att hantera känslor, och oro gör det svårare att sova.',
    ],
    signs: [
      'Svårt att somna eller somna om',
      'Vaknar tidigt och kan inte somna igen',
      'Trött och okoncentrerad på dagarna',
      'Oro inför natten',
    ],
    causes: ['Stress och oro', 'Oregelbundna tider och skärmar sent på kvällen', 'Koffein, alkohol och nikotin', 'Smärta eller andra sjukdomar, till exempel sömnapné'],
    treatment: [
      'KBT för sömn är förstahandsbehandling vid långvariga sömnbesvär. Den finns också via internet.',
      'Sömnmedel används först om annat inte hjälpt, och då under kort tid.',
      'Egenvård: samma uppstigningstid varje dag, varva ner innan sängen, undvik koffein sent och gå upp en stund om du inte kan sova.',
    ],
    myths: [
      { myth: 'Man måste sova åtta timmar.', fact: 'Sömnbehovet varierar mellan personer. Det viktiga är hur du fungerar på dagen.' },
      { myth: 'Alkohol hjälper en att sova.', fact: 'Alkohol kan göra det lättare att somna men försämrar sömnen under natten.' },
    ],
    youth: ['Unga behöver ofta mer sömn. Skärmar och sociala medier sent på kvällen kan störa sömnen.'],
    relatives: ['Snarkar någon kraftigt och är trött på dagarna kan det vara sömnapné – tipsa om vårdcentralen.'],
    tools: [
      { label: 'Guidad meditation', route: 'Self-Help Exercises', params: { exercise: 'meditation' } },
      { label: 'Råd om sömn och återhämtning', route: 'Stress Management' },
    ],
    articleId: 'sleep',
    seekHelp: ['Om sömnen inte blir bättre trots att du ändrat dina vanor – kontakta vårdcentralen eller ansök om internetbehandling.'],
    lines: [L.r1177],
    sources: [
      { title: '1177: Sömnsvårigheter', url: `${S1177}/liv--halsa/stresshantering-och-somn/somnsvarigheter/` },
      { title: '1177: Läkemedel vid sömnsvårigheter', url: `${S1177}/undersokning-behandling/behandling-med-lakemedel/lakemedel-utifran-diagnos/lakemedel-vid-somnsvarigheter/` },
      { title: '1177: Barns sömn', url: `${S1177}/barn--gravid/att-ta-hand-om-barn/barns-somn/` },
    ],
  },
  {
    id: 'selfharm',
    emoji: '🩹',
    title: 'Självskada',
    summary: 'När du skadar dig själv för att stå ut',
    about: [
      'Självskadebeteende innebär att man medvetet skadar sig själv fysiskt, ofta för att slippa svåra känslor för en stund.',
      'Det hänger ofta ihop med depression, ångest eller ätstörning. Det går att sluta, men det är svårt att göra ensam – stöd hjälper.',
    ],
    signs: ['Att skada sig för att få lättnad', 'Att dölja skador, till exempel med långa ärmar', 'Skam och ensamhet kring det'],
    causes: ['Känslor som känns för starka att bära', 'Mobbning, våld, kriser eller svåra upplevelser', 'Samtidig depression, ångest eller ätstörning'],
    treatment: [
      'Samtalsbehandling, till exempel KBT eller DBT, där man lär sig andra sätt att hantera känslor.',
      'Behandling av det som ligger bakom, som depression eller ångest.',
      'Lindrigare besvär kan behandlas på vårdcentralen; vid samtidig psykiatrisk sjukdom inom specialistpsykiatrin.',
    ],
    myths: [
      { myth: 'Det handlar om att söka uppmärksamhet.', fact: 'De flesta döljer sina skador. Det är ett sätt att stå ut – och ett tecken på att man behöver stöd.' },
      { myth: 'Den som skadar sig vill dö.', fact: 'Inte nödvändigtvis – men självskada ska alltid tas på allvar.' },
    ],
    youth: ['Är du under 18: prata med BRIS (116 111), skolkuratorn eller ungdomsmottagningen.'],
    relatives: ['Bemöt utan att döma eller ställa ultimatum. Visa att du bryr dig och hjälp till att få vård.'],
    tools: [
      { label: 'Stöd vid självskada', route: 'Self-Harm' },
      { label: 'Akut hjälp', route: 'Crisis Resources' },
    ],
    seekHelp: [
      'Ring 112 om skadan är allvarlig eller om du har tagit något.',
      'Prata med vårdcentralen, 1177, skolkuratorn eller BRIS (under 18).',
    ],
    lines: [L.sjalvmord, L.hjalplinjen, L.bris, L.r1177],
    sources: [
      { title: '1177: Att skada sig själv', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/att-skada-sig-sjalv/att-skada-sig-sjalv/` },
      SOURCES.stod,
    ],
  },
  {
    id: 'eating',
    emoji: '🍽️',
    title: 'Ätstörningar',
    summary: 'När mat, vikt och kropp tar över tankarna',
    about: [
      'Vid en ätstörning kretsar tankarna mycket kring mat, vikt och kropp, och ätandet blir ett sätt att hantera känslor.',
      'Anorexi innebär att man svälter sig eller håller strikt diet och kan vara livshotande. Bulimi innebär hetsätning följt av försök att göra sig av med maten. Hetsätningsstörning innebär återkommande hetsätning. Atypisk anorexi kan finnas även utan undervikt.',
      'Ätstörningar kan drabba alla, oavsett kön, ålder och kroppsform. De flesta som får behandling blir friska.',
    ],
    signs: [
      'Strikta regler kring mat eller att hoppa över måltider',
      'Hetsätning, eller att kompensera med kräkning, laxermedel eller överdriven träning',
      'Stark rädsla för att gå upp i vikt',
      'Att självkänslan styrs av vikt och utseende',
      'Att undvika att äta med andra',
    ],
    causes: ['Ofta en kombination av ärftlighet, personlighet och omgivning', 'Bantning kan vara en utlösande faktor', 'Ideal i media och sociala medier kan påverka'],
    treatment: [
      'Behandlingen anpassas efter typ och svårighetsgrad, ofta med samtal (till exempel KBT) och stöd kring mat.',
      'För barn och unga involveras ofta familjen i behandlingen.',
      'Det finns internetbehandling med god effekt och specialiserad ätstörningsvård i alla regioner.',
    ],
    myths: [
      { myth: 'Man ser på någon om den har en ätstörning.', fact: 'Nej. Många med ätstörning har normal vikt.' },
      { myth: 'Det drabbar bara unga tjejer.', fact: 'Ätstörningar drabbar alla kön och åldrar.' },
    ],
    youth: ['Prata med skolsköterskan eller ungdomsmottagningen. Ju tidigare hjälp, desto bättre.'],
    relatives: ['Fokusera på hur personen mår, inte på vikt och mat. Frisk och Fri har en stödlinje för anhöriga.'],
    tools: [{ label: 'Följ ditt mående i humördagboken', route: 'Mood Tracking' }],
    seekHelp: [
      'Kontakta vårdcentralen, 1177 eller ungdomsmottagningen. Det finns specialiserad ätstörningsvård.',
      'Vid svimning, hjärtklappning eller mycket snabb viktnedgång – sök vård direkt.',
    ],
    lines: [L.friskfri, L.friskfriAnhorig, L.r1177, L.bris],
    sources: [
      { title: '1177: Ätstörningar', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/atstorningar/atstorningar/` },
      { title: '1177: Bulimi', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/atstorningar/bulimi/` },
      { title: 'Frisk och Fri – Riksföreningen mot ätstörningar', url: 'https://www.friskfri.se' },
    ],
  },
  {
    id: 'trauma',
    emoji: '⚡',
    title: 'Trauma och PTSD',
    summary: 'När något svårt fortsätter att påverka dig',
    about: [
      'Efter en svår händelse – en olycka, ett överfall, våld, krig eller förlust – är det vanligt att må dåligt en tid. För de flesta blir det bättre med tiden.',
      'En mindre del utvecklar posttraumatiskt stressyndrom (PTSD), där besvären håller i sig mer än en månad. PTSD kan också komma efter upprepade trauman. Det går att behandla, och de flesta blir friska.',
    ],
    signs: [
      'Återkommande minnesbilder, flashbacks eller mardrömmar',
      'Att undvika platser, personer eller samtal som påminner',
      'Att vara ständigt på helspänn, lättskrämd eller ha svårt att sova',
      'Känslomässig avstängdhet, skuld eller skam',
    ],
    causes: ['Händelser där man upplevt fara för sitt eget eller andras liv', 'Upprepat våld eller övergrepp', 'Bristande stöd efteråt kan öka risken'],
    treatment: [
      'Traumafokuserad KBT, där man gradvis bearbetar minnena, är förstahandsbehandling.',
      'Läkemedel har oftast mindre effekt vid PTSD.',
      'Stöd från omgivningen och vardagsrutiner hjälper återhämtningen.',
    ],
    myths: [
      { myth: 'Det är bäst att aldrig prata om det.', fact: 'Undvikande håller ofta liv i besvären. Behandling hjälper dig att bearbeta i din takt.' },
      { myth: 'Alla som varit med om något svårt får PTSD.', fact: 'De flesta återhämtar sig. En mindre del utvecklar PTSD.' },
    ],
    youth: ['Barn kan reagera med rädsla, ilska, oro eller att dra sig undan. Barn med PTSD behöver behandling i vården.'],
    relatives: ['Lyssna om personen vill prata, men pressa inte. Uppmuntra kontakt med vården.'],
    tools: [
      { label: 'Jordning 5-4-3-2-1', route: 'Self-Help Exercises', params: { exercise: 'grounding' } },
      { label: 'Stöd vid våld och hot', route: 'Conflict Resolution' },
    ],
    seekHelp: [
      'Om besvären håller i sig mer än en månad, eller är mycket svåra – kontakta vårdcentralen eller en psykiatrisk öppenvårdsmottagning.',
      'Har du utsatts för brott kan Brottsofferjouren (116 006) ge stöd.',
    ],
    lines: [L.r1177, L.brottsoffer, L.kvinnofrid, L.bris],
    sources: [
      { title: '1177: Posttraumatiskt stressyndrom (PTSD)', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/posttraumatiskt-stressyndrom-ptsd/` },
      { title: '1177: PTSD hos barn och tonåringar', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/posttraumatiskt-stressyndrom-hos-barn-och-tonaringar/` },
    ],
  },
  {
    // Normala krisreaktioner (REDO_PLAN.md Fas 3 #49).
    // Underlag (kontrollerat 2026-12-05): 1177 "Att hamna i kris", "Råd till dig som mår dåligt efter skrämmande händelser"
    // och "Posttraumatiskt stressyndrom, PTSD" – vanliga reaktioner, att de flesta blir bättre av sig själva,
    // sök hjälp om det inte börjar bli bättre efter två till fyra veckor, 112 och psykiatrisk akutmottagning vid akut läge.
    // GRANSKA: klinisk kompetens (krisstöd eller psykiatri).
    id: 'crisisReactions',
    emoji: '🌊',
    title: 'Efter en svår händelse',
    summary: 'Vanliga reaktioner – och när du ska söka hjälp',
    about: [
      'Efter en olycka, ett våldsamt eller skrämmande besked, en brand eller något annat svårt är det vanligt att reagera starkt. Det är normala reaktioner på något onormalt.',
      'Människor reagerar olika. En del vill prata mycket, andra blir tysta. Ibland kommer reaktionen långt efteråt. För de flesta blir det bättre av sig självt efter några veckor.',
    ],
    signs: [
      'Overklighet, kaos eller tomhet – som om det inte har hänt på riktigt',
      'Oro, rädsla, ilska, skuld eller skam, ofta känslor som växlar snabbt',
      'Bilder och tankar om händelsen som kommer tillbaka, och mardrömmar',
      'Att undvika platser, personer eller saker som påminner',
      'Svårt att sova eller äta, ont i magen eller huvudet, hjärtklappning',
    ],
    causes: [],
    treatment: [],
    myths: [
      { myth: 'Den som reagerar starkt är svag.', fact: 'Starka reaktioner är vanliga och säger inget om hur du klarar dig på sikt.' },
      { myth: 'Man måste prata om allt direkt.', fact: 'Ingen ska pressas att berätta. Det viktiga är att ha människor omkring sig och att få prata när man vill.' },
    ],
    youth: ['Barn och unga reagerar också – ibland med lek, ilska eller ont i magen. Prata med en vuxen du litar på, skolkuratorn eller BRIS på 116 111.'],
    relatives: [
      'Var nära och lyssna, men pressa inte. Hjälp till med vardagen – mat, sömn och sällskap.',
      'Säg gärna att reaktionerna är vanliga. Märker du att det inte blir bättre efter några veckor, hjälp personen att söka vård.',
    ],
    tools: [
      { label: 'Psykologisk första hjälp – så stöttar du direkt efteråt', route: 'Help Someone', params: { tab: 'pfa' } },
      { label: 'Trauma och PTSD', route: 'Mental Health', params: { topic: 'trauma' } },
      { label: 'Andas med mig', route: 'Self-Help Exercises', params: { exercise: 'breathing' } },
      { label: 'Krishantering för kollegor och chefer', route: 'Crisis Management' },
    ],
    sections: [
      {
        title: 'Det här brukar hjälpa',
        items: [
          'Var med människor du tycker om. Du behöver inte prata om det som hänt om du inte vill.',
          'Försök sova, äta och röra på dig som vanligt – rutiner ger trygghet.',
          'Undvik att döva känslorna med alkohol eller droger.',
          'Ta det lugnt med nyheter och sociala medier om de gör det värre.',
          'Ge dig själv tid. Det är okej att må dåligt ett tag.',
        ],
      },
    ],
    seekHelp: [
      'Kontakta vårdcentralen om du inte börjar må bättre efter två till fyra veckor, eller om det blir svårt att klara vardagen.',
      'Ring 1177 för råd dygnet runt, eller prata med en stödlinje.',
      'Mår du mycket dåligt eller har tankar på att ta ditt liv – ring 112, Självmordslinjen 90101, eller sök dig direkt till en psykiatrisk akutmottagning.',
    ],
    lines: [L.r1177, L.sjalvmord, L.hjalplinjen, L.medmanniska, L.brottsoffer],
    sources: [
      { title: '1177: Att hamna i kris', url: `${S1177}/liv--halsa/psykisk-halsa/att-hamna-i-kris/` },
      { title: '1177: Posttraumatiskt stressyndrom, PTSD', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/angest/posttraumatiskt-stressyndrom-ptsd/` },
    ],
    callButtons: true,
  },
  {
    id: 'grief',
    emoji: '🕯️',
    // Fas 3 #17 utökade ämnet. Underlag (kontrollerat 2026-12-02): 1177 "Att hamna i kris" (uppdaterad 2026-02-11).
    // GRANSKA: klinisk kompetens innan publicering.
    title: 'Sorg och förlust',
    summary: 'Efter dödsfall, separation eller andra stora förluster',
    about: [
      'Sorg är en naturlig reaktion på förlust. Den kommer ofta i vågor och kan kännas som ledsenhet, ilska, skuld, tomhet eller lättnad.',
      'En kris kan komma efter en plötslig händelse eller en långvarig motgång. Den går över, även om det inte går att säga när. I en kris är det vanligt att tillfälligt känna att livet inte är värt att leva.',
    ],
    signs: [
      'Starka känslor som kommer i vågor',
      'Overklighetskänsla, särskilt i början',
      'Längtan, saknad, skuld eller ilska',
      'Svårt att sova, äta eller koncentrera sig',
      'Kroppsliga besvär som ont i magen eller huvudet och hjärtklappning',
    ],
    causes: ['Dödsfall, separation, sjukdom, arbetslöshet eller andra stora förändringar'],
    treatment: [
      'De flesta behöver tid och människor omkring sig – inte behandling.',
      'Vårdcentralen kan erbjuda krisbearbetande samtal. Jourhavande präst nås via 112 nattetid.',
      'Om sorgen efter lång tid fortfarande gör det svårt att fungera kan samtalsbehandling hjälpa.',
    ],
    myths: [
      { myth: 'Sorg ska gå över efter ett år.', fact: 'Det finns inget rätt sätt eller rätt tid att sörja.' },
      { myth: 'Det är bäst att inte prata om den som dött.', fact: 'Många vill prata om den de förlorat. Fråga.' },
    ],
    youth: [
      'Barn sörjer också, ofta i korta perioder. Ge enkla, ärliga svar och låt barnet vara med i det som händer.',
      'Barn kan tro att det som hänt är deras fel. Säg tydligt att det inte är det, och håll fast vid vardagens rutiner så långt det går.',
    ],
    relatives: [
      'Ta kontakt själv, gärna flera gånger. Lyssna utan att ge goda råd, och hjälp till med praktiska saker.',
      'Finns kvar även efter begravningen – det är ofta då stödet behövs mest.',
      'Har någon tagit sitt liv finns SPES (020-18 18 00) för efterlevande.',
    ],
    tools: [
      { label: 'Känner du dig ensam?', route: 'Loneliness' },
      { label: 'Guidad meditation', route: 'Self-Help Exercises', params: { exercise: 'meditation' } },
      { label: 'När ett barn sörjer', route: 'Parent Support', params: { tab: 'grief' } },
    ],
    sections: [
      {
        title: 'Det finns många sorters förlust',
        items: [
          'Att någon nära dör – plötsligt eller efter lång sjukdom.',
          'En separation, eller att en vänskap tar slut.',
          'Att ett husdjur dör. Den sorgen är verklig, även om omgivningen inte alltid förstår.',
          'Att förlora arbetet, hälsan eller en framtid du hade tänkt dig.',
        ],
      },
      {
        title: 'Det här kan hjälpa',
        items: [
          'Håll fast vid enkla rutiner: sömn, regelbunden mat, rörelse och något du tycker om.',
          'Prata med någon – en vän, en närstående eller en stödlinje.',
          'Berätta för andra vad du behöver. Många vill hjälpa men vet inte hur.',
          'Var försiktig med alkohol, droger och spel om pengar. Det gör ofta sorgen tyngre.',
        ],
      },
    ],
    articleId: 'grief',
    seekHelp: [
      'Om det efter lång tid fortfarande är svårt att fungera i vardagen – prata med vårdcentralen.',
      'Känns det outhärdligt eller har du planer på att ta ditt liv – ring 112 eller åk till psykiatrisk akutmottagning.',
    ],
    lines: [L.medmanniska, L.hjalplinjen, L.spes, L.sjalvmord],
    sources: [{ title: '1177: Att hamna i kris', url: `${S1177}/liv--halsa/psykisk-halsa/att-hamna-i-kris/` }, SOURCES.stod],
  },
  {
    id: 'loneliness',
    emoji: '🤝',
    title: 'Ensamhet',
    summary: 'När du saknar kontakt med andra',
    about: [
      'Att vara ensam och att känna sig ensam är olika saker. Det är den ofrivilliga ensamheten som får oss att må dåligt.',
      'Ensamhet är en vanlig orsak till nedstämdhet. Det är en signal om att du behöver kontakt – inte ett tecken på att något är fel på dig.',
    ],
    signs: ['Att sakna någon att prata med', 'Att känna sig utanför även bland andra', 'Att dra sig undan', 'Nedstämdhet'],
    causes: ['Flytt, separation, förlust, arbetslöshet eller sjukdom', 'Social oro som gör det svårt att ta kontakt', 'Mobbning'],
    treatment: [
      'Små steg: hör av dig till någon, prova en ny aktivitet, engagera dig i en förening.',
      'Ta paus från sociala medier om de gör att du känner dig mer utanför.',
      'Om ensamheten leder till nedstämdhet eller social ångest finns behandling.',
    ],
    myths: [{ myth: 'Den som är ensam vill vara det.', fact: 'Ofrivillig ensamhet är vanligt – och det är modigt att ta första steget.' }],
    youth: ['Prata med en vuxen i skolan. Ungdomsmottagningen hjälper också till med oro, stress och ensamhet.'],
    relatives: ['Hör av dig, även om du inte får svar direkt. Bjud in till något konkret.'],
    tools: [{ label: 'Prata anonymt och hitta gemenskap', route: 'Loneliness' }],
    seekHelp: ['Om ensamheten gör att du mår mycket dåligt – prata med vårdcentralen eller ring Jourhavande medmänniska.'],
    lines: [L.medmanniska, L.hjalplinjen, L.bris],
    sources: [{ title: '1177: Nedstämdhet', url: `${S1177}/liv--halsa/psykisk-halsa/nedstamdhet/` }, { title: '1177: Psykisk hälsa', url: `${S1177}/liv--halsa/psykisk-halsa/` }],
  },
  {
    id: 'substance',
    emoji: '🌱',
    title: 'Alkohol, droger och spel',
    summary: 'När användningen börjar ta över',
    about: [
      'Många använder alkohol eller droger för att döva jobbiga känslor. Det kan ge lättnad för stunden men göra ångest, sömn och nedstämdhet värre på sikt.',
      'Många ändrar sina vanor utan behandling, men det finns effektiv hjälp för den som behöver.',
    ],
    signs: [
      'Att använda mer eller oftare än du tänkt',
      'Att behöva det för att stå ut eller koppla av',
      'Att det påverkar jobb, skola, ekonomi eller relationer',
      'Att andra oroar sig',
    ],
    causes: ['Stress, ångest eller nedstämdhet', 'Vanor och miljö', 'Ärftlighet'],
    treatment: [
      'Både läkemedel och psykologisk behandling (till exempel KBT eller motiverande samtal) hjälper vid alkoholproblem – och kan kombineras.',
      'Läkemedel som minskar suget finns, till exempel akamprosat, naltrexon och nalmefen.',
      'Vårdcentraler, företagshälsovård och beroendemottagningar erbjuder stöd. Det finns också självhjälpsprogram och grupper.',
      'Egenvård: bestäm i förväg hur mycket du ska dricka. Nikotin kan öka suget efter alkohol.',
    ],
    myths: [{ myth: 'Man måste sluta helt för att få hjälp.', fact: 'Du kan få stöd både för att dricka mindre och för att sluta helt.' }],
    youth: ['Ungdomsmottagningen och skolkuratorn kan hjälpa. Det finns ingen gräns för hur "illa" det måste vara.'],
    relatives: ['Alkoholhjälpen och Droghjälpen tar också emot samtal från anhöriga. Ta hand om dig själv.'],
    tools: [{ label: 'Håll koll och hantera suget', route: 'Substance Abuse' }],
    seekHelp: ['Ring Alkoholhjälpen (020-84 44 48) eller Droghjälpen (020-91 91 91) anonymt, eller kontakta vårdcentralen eller 1177.'],
    lines: [L.alkohol, L.drog, L.spel, L.r1177],
    sources: [
      { title: '1177: Alkohol', url: `${S1177}/liv--halsa/tobak-och-alkohol/alkohol/` },
      { title: '1177: Så kan du ändra dina alkoholvanor', url: `${S1177}/liv--halsa/tobak-och-alkohol/alkohol/sa-kan-du-andra-dina-alkoholvanor/` },
      { title: '1177: Behandling och stöd vid alkoholproblem', url: `${S1177}/undersokning-behandling/behandlingar-vid-psykiska-sjukdomar-och-besvar/behandling-och-stod-vid-alkoholproblem/` },
    ],
  },
];

export const CARE_PATH = [
  { emoji: '📞', title: '1177', text: 'Ring 1177 dygnet runt för råd om var du ska vända dig. På 1177.se kan du logga in och kontakta din vårdcentral.' },
  { emoji: '🩺', title: 'Vårdcentral', text: 'Första steget för de flesta. Du kan få bedömning, samtalsstöd, behandling och vid behov remiss vidare.' },
  { emoji: '💻', title: 'Internetbehandling', text: 'Många regioner erbjuder KBT via internet, till exempel vid ångest, depression och sömnproblem. Logga in på 1177 eller fråga din vårdcentral.' },
  { emoji: '🧡', title: 'Ungdomsmottagning och elevhälsa', text: 'För dig 13–25 år: ungdomsmottagningen. I skolan finns kurator och skolsköterska.' },
  { emoji: '💼', title: 'Företagshälsovård', text: 'Om din arbetsgivare har företagshälsovård kan du ofta få samtalsstöd där.' },
  { emoji: '🏥', title: 'Psykiatrisk akutmottagning', text: 'När du mår akut dåligt och inte kan vänta. Ring 1177 för att få veta var närmaste finns, eller 112 vid fara.' },
];

export const GENERAL_SOURCES: Source[] = [
  { title: '1177: Psykiska sjukdomar och besvär', url: `${S1177}/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/` },
  SOURCES.sokaVard,
  SOURCES.stod,
];
