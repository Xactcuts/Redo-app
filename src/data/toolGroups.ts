// Startsidans grupper (beslut 2026-12-02, se CLAUDE.md). Nya moduler läggs i rätt grupp när de byggs –
// då kommer de också med i sökningen (src/search/searchIndex.ts) utan fler ändringar.
// Alla skärmar i Akut hjälp ligger i ALWAYS_FREE och får aldrig låsas.
import type { Route } from '../access/tiers';
import { isRouteShown } from '../auth/accounts';

export type Tool = {
  emoji: string;
  title: string;
  text: string;
  /** Skärmen verktyget öppnar. Låsta verktyg öppnas också – skärmen visar då vilken nivå som krävs. */
  route: Route;
};

/** Färg på kortens toppkant i de skarpa grupperna (REDO_TEMA.md avsnitt 3). */
export type Edge = 'dangerLine' | 'accent' | 'success' | 'info';

export type ToolGroup = {
  /** Rubriken skrivs med vanlig skiftläge – skarpa grupper visas med versaler. */
  title: string;
  subtitle: string;
  /** Skarp: mono-etikett med versaler och färgad toppkant. Mjuk: Barlow utan versaler och utan kant. */
  tone: 'sharp' | 'soft';
  edge?: Edge;
  tools: Tool[];
};

const ALL_TOOL_GROUPS: ToolGroup[] = [
  {
    title: 'Akut hjälp',
    subtitle: 'När det gäller – här och nu',
    tone: 'sharp',
    edge: 'dangerLine',
    tools: [
      { emoji: '🛟', title: 'Krisstöd & säkerhetsplan', text: 'När det känns som allra svårast', route: 'Vulnerability' },
      { emoji: '🤝', title: 'Hjälp någon annan', text: 'Orolig för någon? Så stöttar du någon med tankar på att ta sitt liv', route: 'Help Someone' },
      { emoji: '⛑️', title: 'Första hjälpen', text: 'Så hjälper du någon som mår dåligt eller är i fara', route: 'First Aid' },
      { emoji: '❤️', title: 'HLR', text: 'Guider, takthållare och kunskapstest', route: 'CPR' },
      { emoji: '🌙', title: 'Håll mig i handen', text: 'Trygghetslarm när du går ensam – siren, 112 och din position', route: 'Walk Safe' },
      { emoji: '🆔', title: 'Nödkort', text: 'Allergier, läkemedel och anhöriga – att visa för räddningspersonal', route: 'ICE Card' },
    ],
  },
  {
    title: 'Må bättre',
    subtitle: 'Små steg för ett bättre mående',
    tone: 'soft',
    tools: [
      { emoji: '📈', title: 'Humördagbok', text: 'Taggar, anteckningar och veckoöversikt', route: 'Mood Tracking' },
      { emoji: '🧘', title: 'Självhjälpsövningar', text: 'Andning, meditation, jordning, avslappning', route: 'Self-Help Exercises' },
      { emoji: '🍃', title: 'Hantera stress', text: 'Stresskollen, återhämtning och sömn', route: 'Stress Management' },
      { emoji: '📚', title: 'Lär dig mer', text: 'Artiklar om ångest, sömn, sorg och mer', route: 'Educational Resources' },
    ],
  },
  {
    title: 'Relationer',
    subtitle: 'Dina närmaste, ensamhet, konflikter och beroende',
    tone: 'soft',
    tools: [
      { emoji: '💞', title: 'Min trygga krets', text: 'Dina närmaste ett tryck bort – ring eller be dem ringa dig', route: 'Safe Circle' },
      { emoji: '🤝', title: 'Känner du dig ensam?', text: 'Prata anonymt och hitta gemenskap', route: 'Loneliness' },
      { emoji: '🕊️', title: 'Hantera konflikter', text: 'Svåra samtal, jag-budskap och pauser', route: 'Conflict Resolution' },
      { emoji: '🌱', title: 'Alkohol & droger', text: 'Håll koll och hantera suget', route: 'Substance Abuse' },
      { emoji: '🏠', title: 'Våld i nära relationer', text: 'Tecken, säkerhetsplan och stöd – du är inte ensam', route: 'Domestic Violence' },
    ],
  },
  {
    title: 'Hem och beredskap',
    subtitle: 'Klara en vecka på egen hand',
    tone: 'sharp',
    edge: 'accent',
    tools: [
      { emoji: '👨‍👩‍👧', title: 'Familjens krisplan', text: 'Mötesplats, telefonnummer och vem som hämtar barnen', route: 'Family Plan' },
      { emoji: '🎒', title: 'Hemberedskap', text: 'Checklista, kalkylator, strömavbrott, långvarig kris, larm och skyddsrum', route: 'Home Preparedness' },
      { emoji: '🚰', title: 'Vatten i kris', text: 'Närmaste tappställe, vattenkiosk och nödvattenstation – med karta och vägbeskrivning', route: 'Water Crisis' },
      { emoji: '🔥', title: 'Brand i hemmet', text: 'Rädda, varna, larma, släck – och en plan för att ta sig ut', route: 'Home Fire' },
      { emoji: '🚗', title: 'Bilen på vintern', text: 'Packa bilen, få stopp eller bli stående länge i kyla', route: 'Winter Car' },
      { emoji: '⛈️', title: 'Väder och natur', text: 'Storm, översvämning, skogsbrand, värmebölja, snöoväder och fästingar', route: 'Natural Hazards' },
      { emoji: '🛣️', title: 'På vägen', text: 'Trafikolycka och viltolycka – stanna, varna, larma, rädda', route: 'Road Safety' },
      { emoji: '🛡️', title: 'Bedrägerier', text: 'Bluffsamtal, falska sms och BankID – och vad du gör om du blivit lurad', route: 'Scams' },
    ],
  },
  {
    title: 'Friluftsliv',
    subtitle: 'På fjället, till sjöss och på isen',
    tone: 'sharp',
    edge: 'success',
    tools: [
      { emoji: '🏔️', title: 'Fjällsäkerhet', text: 'Larma fjällräddningen, din position på fjällkartan och fjällvett', route: 'Mountain Safety' },
      { emoji: '🧭', title: 'Gå vilse', text: 'Stanna, larma och syns – med ett barnläge att läsa tillsammans', route: 'Lost' },
      { emoji: '⚓', title: 'Sjöräddning', text: 'Larma, visa din position och MAYDAY på VHF', route: 'Sea Rescue' },
      { emoji: '🧊', title: 'Isvett', text: 'Säker på isen – och om du eller någon annan går igenom', route: 'Ice Safety' },
      { emoji: '🌲', title: 'Allemansrätten', text: 'Vad du får göra i naturen – och hur du eldar säkert', route: 'Right Of Access' },
    ],
  },
  {
    title: 'Barn och unga',
    subtitle: 'Stöd, samtal och känslor',
    tone: 'soft',
    tools: [
      { emoji: '🧸', title: 'Stöd för barn och unga', text: 'Ring, chatta, trygg på nätet och gör en trygghetsplan', route: 'Child Support' },
      { emoji: '🌈', title: 'Känsloövningar', text: 'Hitta, förstå och säga hur du känner', route: 'Emotion Exercises' },
      { emoji: '👪', title: 'Barn i kris – för vuxna', text: 'Prata med barn om kris, sorg och skilsmässa – och vart du vänder dig om du är orolig', route: 'Parent Support' },
    ],
  },
  {
    title: 'Arbete och ledarskap',
    subtitle: 'För chefer, kollegor och företagare',
    tone: 'sharp',
    edge: 'info',
    tools: [
      { emoji: '🧭', title: 'Hållbart ledarskap', text: 'Trygga team och beslutsverktyg', route: 'Leadership Strategies' },
      { emoji: '🦺', title: 'Före och efter arbetet', text: 'Fem steg innan, briefing, debriefing och säkerhetsverktyg', route: 'Work Safety' },
      { emoji: '🫂', title: 'Krishantering', text: 'Stötta någon efter en traumatisk händelse – som medmänniska, kollega eller chef', route: 'Crisis Management' },
      { emoji: '📣', title: 'Visselblåsning', text: 'Dina rättigheter och egen dokumentation', route: 'Whistleblower' },
    ],
  },
  {
    title: 'Totalförsvaret',
    subtitle: 'Din roll när det gäller',
    tone: 'sharp',
    edge: 'accent',
    tools: [
      { emoji: '📡', title: 'Lägesbild', text: 'Följ läget just nu – myndigheter först, sedan flyg i realtid', route: 'Situation' },
      { emoji: '📢', title: 'VMA och Hesa Fredrik', text: 'Lyssna på signalerna och se när nästa provlarm är', route: 'Warning Signals' },
      { emoji: '🛡️', title: 'Skyddsrum och stanna inne', text: 'Vad du gör vid VMA och var du hittar närmaste skyddsrum', route: 'Shelter' },
      { emoji: '🔎', title: 'Källkritik', text: 'Kolla innan du delar – varningstecken och pålitliga källor', route: 'Source Criticism' },
      { emoji: '👁️', title: 'Rapportera det som avviker', text: 'Drönare, misstänkt till sjöss eller försök att värva dig', route: 'Report Deviation' },
      { emoji: '🎖️', title: 'Totalförsvarsplikt', text: 'Värnplikt, civilplikt och "Är jag krigsplacerad?"', route: 'Total Defence' },
      { emoji: '🤝', title: 'Hitta din roll', text: 'Frivilliga organisationer där du gör skillnad', route: 'Volunteering' },
    ],
  },
];

/**
 * Grupperna som visas. Skärmar som kräver konto (ACCOUNT_ONLY_ROUTES, t.ex. Humördagboken) tas bort så länge
 * ACCOUNTS_ENABLED är false – på startsidan och i sökningen, som båda läser härifrån.
 */
export const TOOL_GROUPS: ToolGroup[] = ALL_TOOL_GROUPS.map((g) => ({ ...g, tools: g.tools.filter((t) => isRouteShown(t.route)) }));
