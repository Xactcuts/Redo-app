// Hjälp någon annan – så stöttar du en vän, kollega eller anhörig som har tankar på självmord.
//
// Underlag (kontrollerat 2026-12-02):
// - 1177, "Hur kan du hjälpa en person som har självmordstankar?"
//   1177.se/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/sjalvmordstankar/hur-kan-du-hjalpa-en-person-som-har-sjalvmordstankar/
//   (att fråga ökar inte risken, fråga om planer, lämna inte personen ensam vid en konkret plan, lova inte att hålla det hemligt).
// - 1177 Skåne, "Psykisk livräddning – så kan du hjälpa någon som mår dåligt".
// - Mind, Självmordslinjen 90101 – tar även emot samtal från närstående (mind.se).
// - Karolinska institutet / NASP, "Fakta om självmord".
// GRANSKA: klinisk kompetens (psykiatri eller suicidprevention) – särskilt formuleringarna i "Du kan säga".
import type { Helpline } from './support';

export type HelpStep = { emoji: string; title: string; text: string; say?: string[]; avoid?: string[]; urgent?: boolean };

export const SIGNS = [
  'Pratar om att vilja dö, inte orka längre eller vara en börda för andra',
  'Drar sig undan vänner, familj och sådant hen brukade tycka om',
  'Verkar hopplös, eller plötsligt lugn efter en lång tid av att må dåligt',
  'Ger bort saker, säger hejdå på ett ovanligt sätt eller ordnar med sina affärer',
  'Dricker mer, tar droger eller tar större risker än vanligt',
  'Har nyligen varit med om en stor förlust, en kris, en separation eller ett misslyckande',
];

export const STEPS: HelpStep[] = [
  {
    emoji: '👀',
    title: 'Säg vad du har märkt',
    text: 'Välj en lugn stund där ni kan prata ostört. Berätta vad du har sett – utan att döma.',
    say: ['"Jag har märkt att du verkar må dåligt. Jag bryr mig om dig och undrar hur du har det."'],
    avoid: ['Att vänta på att hen ska ta upp det själv', 'Att prata om det i förbifarten eller inför andra'],
  },
  {
    emoji: '❓',
    title: 'Fråga rakt ut',
    text: 'Fråga lugnt och tydligt om självmordstankar. Att fråga ökar inte risken – för många är det en lättnad att få säga det.',
    say: ['"Har du haft tankar på att inte vilja leva?"', '"Tänker du på att ta ditt liv?"'],
    avoid: ['Omskrivningar som "du tänker väl inte göra något dumt?" – de gör det svårare att svara ärligt'],
  },
  {
    emoji: '👂',
    title: 'Lyssna och ta det på allvar',
    text: 'Om svaret är ja: håll dig lugn, och tacka för att hen berättar. Låt hen prata klart. Du behöver inte ha några svar.',
    say: ['"Tack för att du berättar. Det måste vara jättetungt."', '"Jag stannar här med dig."'],
    avoid: ['Att säga "rycka upp dig" eller "tänk på dem du har omkring dig"', 'Att argumentera, skämta bort det eller bli arg'],
  },
  {
    emoji: '🧭',
    title: 'Fråga om planer',
    text: 'Fråga om hen har tänkt på hur eller när. Har hen en konkret plan, eller har tillgång till något att skada sig med, är läget akut.',
    say: ['"Har du tänkt på hur du skulle göra?"', '"Har du bestämt när?"'],
  },
  {
    emoji: '🚨',
    title: 'Vid akut fara: ring 112',
    urgent: true,
    text: 'Lämna inte personen ensam om det finns en konkret plan eller om du är rädd att hen ska skada sig nu. Ring 112, eller följ med till en psykiatrisk akutmottagning. Ta om möjligt bort det som kan användas för att skada sig.',
    avoid: ['Att lova att hålla det hemligt – berätta för någon som kan hjälpa'],
  },
  {
    emoji: '🤝',
    title: 'Hjälp hen att söka hjälp',
    text: 'Om det inte är akut: hjälp personen att kontakta vården eller en stödlinje. Erbjud dig att ringa tillsammans, boka en tid eller följa med.',
    say: ['"Ska vi ringa Självmordslinjen tillsammans?"', '"Jag kan följa med till vårdcentralen."'],
  },
  {
    emoji: '📅',
    title: 'Håll kontakten',
    text: 'Hör av dig igen de närmaste dagarna, även om samtalet kändes svårt. Att någon bryr sig gör skillnad.',
    say: ['"Jag tänkte på dig. Hur har du det i dag?"'],
  },
];

export const SELF_CARE = [
  'Det är tungt att stötta någon som mår så dåligt. Du behöver inte bära det ensam.',
  'Prata med någon du litar på – utan att sprida mer än nödvändigt.',
  'Självmordslinjen tar emot samtal även från dig som är orolig för någon annan.',
  'Du är inte ansvarig för någon annans liv. Du har gjort det viktigaste: du har frågat och brytt dig.',
  'Om något har hänt: be om stöd för din egen skull, till exempel via vårdcentralen eller en stödlinje.',
];

export const HELP_LINES: Helpline[] = [
  { title: '112', text: 'Akut fara för liv', tel: '112' },
  { title: 'Självmordslinjen', text: '90101 · telefon och chatt, även för dig som är orolig för någon', tel: '90101', url: 'https://mind.se' },
  { title: '1177', text: 'Sjukvårdsrådgivning dygnet runt – och hjälp att hitta vård', tel: '1177', url: 'https://www.1177.se' },
  { title: 'Hjälplinjen', text: '90 390 · för dig över 18', tel: '90390' },
  { title: 'BRIS för vuxna', text: '0771-50 50 50 · om personen du är orolig för är ett barn', tel: '0771505050', url: 'https://www.bris.se' },
];

export const HELP_SOURCES = [
  {
    title: 'Hur kan du hjälpa en person som har självmordstankar?',
    source: '1177',
    url: 'https://www.1177.se/sjukdomar--besvar/psykiska-sjukdomar-och-besvar/sjalvmordstankar/hur-kan-du-hjalpa-en-person-som-har-sjalvmordstankar/',
  },
  { title: 'Självmordslinjen', source: 'Mind', url: 'https://mind.se/stod-kunskap/prata-eller-chatta-med-volontar/sjalvmordslinjen/' },
];

// ---- Psykologisk första hjälp (REDO_PLAN.md Fas 3 #48) ------------------------------------
//
// Underlag (kontrollerat 2026-12-05):
// - Svenska Röda Korset, "Så kan du ge ett bra stöd" och "Handbok för krisstöd och krisstödjare" (2024):
//   stödet utgår från psykologisk första hjälp och ska främja trygghet, lugn, samhörighet, tillit och hopp;
//   stöd människors egen förmåga, normalisera reaktioner.
// - Rädda Barnen och Röda Korset, "Kort handbok om akut barnkrisstöd" (2024): den vuxnes lugn smittar av sig.
// - 1177: vanliga reaktioner efter en svår händelse och när man ska söka hjälp (se ämnet crisisReactions).
// Texterna är skrivna med egna ord.
// GRANSKA: klinisk kompetens (krisstöd, till exempel Röda Korset eller psykiatri).

export const PFA_INTRO =
  'Direkt efter en olycka eller en svår händelse behöver de flesta inte terapi – de behöver en lugn människa bredvid sig. Du kan göra stor skillnad med enkla saker.';

export const PFA_STEPS: HelpStep[] = [
  {
    emoji: '🛡️',
    title: 'Trygghet',
    text: 'Se först till att ni är i säkerhet. Ring 112 om någon är skadad eller om det är fortsatt fara. Flytta er från platsen om det går, och ge värme, vatten och något att sitta på.',
  },
  {
    emoji: '🌬️',
    title: 'Lugn',
    text: 'Var lugn själv – ditt lugn smittar. Tala långsamt och enkelt. Det är okej att vara tyst tillsammans.',
    say: ['"Jag är här. Jag stannar hos dig."', '"Vi tar det lugnt. Andas med mig."'],
  },
  {
    emoji: '🤝',
    title: 'Samhörighet',
    text: 'Hjälp personen att få kontakt med sina närmaste – låna ut din telefon eller ring åt hen. Lämna inte någon i chock ensam.',
  },
  {
    emoji: '💪',
    title: 'Tillit till egen förmåga',
    text: 'Fråga vad personen behöver i stället för att bestämma åt hen. Låt hen göra det hen klarar själv, och ge enkel, saklig information om vad som händer.',
    say: ['"Vad behöver du just nu?"', '"Vill du att jag ringer någon?"'],
  },
  {
    emoji: '🌱',
    title: 'Hopp',
    text: 'Berätta att starka reaktioner är vanliga efter något sådant här, och att de brukar bli lindrigare med tiden. Det finns hjälp att få.',
    avoid: ['Pressa personen att berätta detaljer', '"Det kunde ha varit värre"', 'Lova saker du inte vet, till exempel att någon klarar sig'],
  },
];

export const PFA_SOURCES = [
  { title: 'Så kan du ge ett bra stöd', source: 'Svenska Röda Korset', url: 'https://rednet.rodakorset.se/siteassets/dokument/kunskap-och-stod/frivillighet-och-engagemang/psykosocialt-stod/sa-kan-du-ge-ett-bra-stod.pdf' },
];
