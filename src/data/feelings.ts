// Känslor för barn – enkla ord och förklaringar.
export type Feeling = {
  key: string;
  label: string; // "glad"
  title: string; // "Glad"
  emoji: string;
  color: string;
  hard: boolean; // en känsla som kan vara jobbig att bära
  about: string;
};

export const FEELINGS: Feeling[] = [
  { key: 'happy', title: 'Glad', label: 'glad', emoji: '😊', color: '#FFE7A3', hard: false, about: 'Glädje kan kännas varmt och pirrigt i kroppen. Man vill kanske skratta, hoppa eller dela med sig.' },
  { key: 'sad', title: 'Ledsen', label: 'ledsen', emoji: '😢', color: '#CFE3FF', hard: true, about: 'När man är ledsen kan det kännas tungt i bröstet och man vill kanske gråta. Det är okej att gråta – det hjälper kroppen.' },
  { key: 'angry', title: 'Arg', label: 'arg', emoji: '😠', color: '#FFD0C7', hard: true, about: 'Ilska kan kännas varmt i ansiktet och spänt i händerna. Det är okej att vara arg – men inte okej att skada sig själv eller någon annan.' },
  { key: 'scared', title: 'Rädd', label: 'rädd', emoji: '😨', color: '#E3D7FF', hard: true, about: 'Rädsla kan få hjärtat att slå fort och magen att knipa. Rädsla vill skydda dig. Berätta för en vuxen vad du är rädd för.' },
  { key: 'worried', title: 'Orolig', label: 'orolig', emoji: '😟', color: '#E6E1F7', hard: true, about: 'Oro är tankar som snurrar om vad som kan hända. Det kan kännas som fjärilar i magen. Att prata om oron gör den ofta mindre.' },
  { key: 'tired', title: 'Trött', label: 'trött', emoji: '😴', color: '#E2E8F0', hard: false, about: 'När man är trött blir allt jobbigare – även känslor. Kroppen behöver vila, mat och vatten.' },
  { key: 'proud', title: 'Stolt', label: 'stolt', emoji: '😎', color: '#D9F2E3', hard: false, about: 'Stolthet känns när du har klarat något eller varit modig. Det är fint att vara stolt över sig själv!' },
  { key: 'jealous', title: 'Avundsjuk', label: 'avundsjuk', emoji: '😒', color: '#DDF1C8', hard: true, about: 'Avundsjuka känns när någon annan har något man själv vill ha. Alla känner så ibland.' },
  { key: 'lonely', title: 'Ensam', label: 'ensam', emoji: '🥺', color: '#D8E6F3', hard: true, about: 'Att känna sig ensam kan göra ont, även när det finns folk omkring en. Berätta för någon – du förtjänar sällskap.' },
  { key: 'surprised', title: 'Förvånad', label: 'förvånad', emoji: '😮', color: '#FFE3F1', hard: false, about: 'Man blir förvånad när något oväntat händer. Det kan vara en rolig eller en konstig överraskning.' },
  { key: 'excited', title: 'Pirrig', label: 'pirrig', emoji: '🤩', color: '#FFE9CC', hard: false, about: 'Pirrig kan man vara när man ser fram emot något – eller är lite nervös. Det kittlar i magen.' },
  { key: 'calm', title: 'Lugn', label: 'lugn', emoji: '😌', color: '#D5F0EC', hard: false, about: 'Lugn känns som när kroppen är mjuk och andetagen är långsamma. Det är skönt att känna sig lugn.' },
];

export const feelingFor = (key: string | null | undefined) => FEELINGS.find((f) => f.key === key);

export const BODY_PARTS = ['Huvudet', 'Ansiktet', 'Halsen', 'Bröstet', 'Magen', 'Händerna', 'Benen', 'Hela kroppen'];

export const SIZES = [
  { value: 1, emoji: '🌱', label: 'pytteliten' },
  { value: 2, emoji: '🌿', label: 'liten' },
  { value: 3, emoji: '🌳', label: 'mellanstor' },
  { value: 4, emoji: '⛰️', label: 'stor' },
  { value: 5, emoji: '🌋', label: 'jättestor' },
];

// Passar efter "Jag skulle vilja …"
export const NEEDS = ['få en kram', 'vara ifred en stund', 'prata med någon', 'få hjälp', 'leka', 'vila', 'att någon lyssnar på mig'];

export type Scenario = { text: string; accepted: string[]; options: string[] };

export const SCENARIOS: Scenario[] = [
  { text: 'Alex har byggt ett högt torn av klossar. Någon springer förbi och tornet ramlar.', accepted: ['angry', 'sad'], options: ['angry', 'happy', 'sad', 'calm'] },
  { text: 'Sam ska sova hos en kompis för första gången.', accepted: ['excited', 'worried', 'happy'], options: ['excited', 'tired', 'worried', 'angry'] },
  { text: 'Ella har övat länge och kan äntligen cykla utan stödhjul.', accepted: ['proud', 'happy'], options: ['proud', 'scared', 'happy', 'lonely'] },
  { text: 'Noah sitter ensam på rasten när de andra leker.', accepted: ['lonely', 'sad'], options: ['surprised', 'lonely', 'sad', 'proud'] },
  { text: 'Det åskar ute och Maja hör en hög smäll.', accepted: ['scared', 'surprised'], options: ['scared', 'calm', 'surprised', 'jealous'] },
];

/** Bygger en mening som barnet kan säga eller visa för en vuxen. */
export function buildFeelingSentence(feelingKey: string | null, when: string, needs: string[]) {
  const f = feelingFor(feelingKey);
  if (!f) return '';
  let s = `Jag känner mig ${f.label}`;
  const w = when.trim().replace(/[.!?]+$/, '');
  if (w) s += ` när ${w}`;
  s += '.';
  if (needs.length) {
    const list = needs.length === 1 ? needs[0] : `${needs.slice(0, -1).join(', ')} och ${needs[needs.length - 1]}`;
    s += ` Jag skulle vilja ${list}.`;
  }
  return s;
}
