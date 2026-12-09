// Före och efter arbetet – fem steg innan, pre-job briefing, post-job debriefing
// och andra verktyg för säkert arbete (s.k. human performance-verktyg).
//
// Innehållet är allmänna, vedertagna arbetssätt från säkerhetsarbete i bl.a. industri,
// energi, bygg och vård, skrivet i egna ord. Upplägget av "Fem steg innan" skiljer sig
// mellan arbetsplatser – appen säger därför alltid att arbetsplatsens egna rutiner gäller.
// Låt gärna en arbetsmiljöingenjör eller ett skyddsombud granska texterna.
import { allItemIds, prepItems as items, type PrepCategory } from './checklist';

export const BRIEF_PREFIX = 'jobBrief:';
export const DEBRIEF_PREFIX = 'jobDebrief:';

export type FiveStep = { title: string; question: string; points: string[] };

/** Fem steg innan – en snabb egenkontroll precis innan du börjar. */
export const FIVE_STEPS: FiveStep[] = [
  {
    title: 'Stanna upp',
    question: 'Är jag redo att börja?',
    points: ['Ta en kort paus innan du sätter igång – även om det är bråttom.', 'Är du utvilad, fokuserad och rätt person för uppgiften?', 'Är du på rätt plats och vid rätt utrustning?'],
  },
  {
    title: 'Förstå uppgiften',
    question: 'Vet jag exakt vad som ska göras?',
    points: ['Vad är målet och i vilken ordning görs momenten?', 'Har du instruktion, tillstånd och rätt behörighet?', 'Vet du vem du ska rapportera till?'],
  },
  {
    title: 'Se riskerna',
    question: 'Vet jag vad som kan gå fel?',
    points: [
      'Vilka energier finns – el, tryck, värme, höjd, rörliga delar, kemikalier?',
      'Vilket moment får absolut inte gå fel?',
      'Finns det felfällor – tidspress, störningar, ny eller ovan uppgift?',
      'Har något ändrats sedan planeringen?',
    ],
  },
  {
    title: 'Skydda dig och andra',
    question: 'Är riskerna hanterade?',
    points: ['Är frånkoppling, låsning och märkning gjord och kontrollerad?', 'Har du rätt skyddsutrustning och fungerande verktyg?', 'Är området avspärrat och vet de som berörs om arbetet?'],
  },
  {
    title: 'Klart att starta?',
    question: 'Kan jag börja säkert?',
    points: ['Vet alla sin roll och när arbetet ska stoppas?', 'Vet du vad du gör om något händer – larm, utrymning, första hjälpen?', 'Om svaret är nej eller kanske: börja inte. Stoppa och fråga.'],
  },
];

/** Pre-job briefing – genomgång med alla som är med, innan arbetet börjar. */
export const BRIEFING: PrepCategory[] = [
  {
    id: 'task',
    emoji: '🎯',
    title: 'Uppgiften',
    why: 'Alla ska ha samma bild av vad som ska göras och varför.',
    items: items('task', [
      'Syftet och vad som är klart när vi är klara',
      'Arbetsmomenten i ordning',
      'Instruktion, arbetsorder och tillstånd finns och gäller',
      'Vem gör vad – och vem leder arbetet',
    ]),
  },
  {
    id: 'risk',
    emoji: '⚠️',
    title: 'Riskerna',
    why: 'Fokusera på det som kan skada någon eller inte går att göra ogjort.',
    items: items('risk', [
      'Kritiska moment – det som inte får gå fel',
      'Energikällor och farliga ämnen',
      'Felfällor just i dag: tidspress, trötthet, nya i gruppen, störningar',
      'Erfarenheter från tidigare liknande jobb och tillbud',
    ]),
    tips: ['Fråga: "Vad är det värsta som kan hända – och vad gör vi för att det inte ska hända?"'],
  },
  {
    id: 'protect',
    emoji: '🦺',
    title: 'Skydd',
    why: 'Barriärerna som ska stoppa en olycka måste finnas på plats innan start.',
    items: items('protect', [
      'Frånkoppling, låsning och märkning – och vem som kontrollerar',
      'Personlig skyddsutrustning',
      'Avspärrning och information till andra i området',
      'Verktyg och utrustning kontrollerade',
    ]),
  },
  {
    id: 'stop',
    emoji: '✋',
    title: 'Om något händer',
    why: 'Bestäm i förväg när ni stoppar och vad ni gör vid en nödsituation.',
    items: items('stop', [
      'Stoppkriterier – när vi avbryter och frågar',
      'Larmnummer, återsamlingsplats och utrymningsväg',
      'Var första hjälpen och hjärtstartaren finns',
      'Hur vi kommunicerar – radio, telefon, tecken',
    ]),
  },
  {
    id: 'team',
    emoji: '🤝',
    title: 'Alla med?',
    why: 'En briefing är klar först när alla har förstått och fått ställa frågor.',
    items: items('team', [
      'Alla har fått säga vad de ska göra med egna ord',
      'Alla har fått ställa frågor',
      'Alla mår bra och är redo att jobba',
      'Alla vet att vem som helst får säga stopp',
    ]),
  },
];

/** De fyra frågorna i en post-job debriefing (efter modellen After Action Review). */
export const DEBRIEF_QUESTIONS: { q: string; hint: string }[] = [
  { q: 'Vad skulle hända?', hint: 'Plan, mål och förväntat resultat.' },
  { q: 'Vad hände egentligen?', hint: 'Beskriv fakta, i tidsordning – utan att leta syndabockar.' },
  { q: 'Varför blev det skillnad?', hint: 'Vad fungerade bra, vad var svårt, vad överraskade?' },
  { q: 'Vad tar vi med oss?', hint: 'Vad gör vi likadant nästa gång, vad ändrar vi – och vem gör vad?' },
];

/** Post-job debriefing – avsluta arbetet ordentligt och lär av det. */
export const DEBRIEFING: PrepCategory[] = [
  {
    id: 'close',
    emoji: '🧰',
    title: 'Avsluta arbetet',
    why: 'Lämna platsen säker och i det skick nästa person förväntar sig.',
    items: items('close', [
      'Arbetet är kontrollerat och fungerar',
      'Verktyg och material är räknade och bortplockade',
      'Låsning och avspärrning är hävd på rätt sätt – och berörda vet om det',
      'Platsen är städad och återställd',
    ]),
  },
  {
    id: 'report',
    emoji: '📝',
    title: 'Rapportera',
    why: 'Det som inte rapporteras går inte att lära av.',
    items: items('report', [
      'Dokumentation och arbetsorder är ifyllda',
      'Avvikelser, tillbud och skador är rapporterade',
      'Överlämning till nästa skift eller beställaren är gjord',
    ]),
    tips: ['Ett tillbud som rapporteras i dag kan förhindra en olycka i morgon.'],
  },
  {
    id: 'learn',
    emoji: '💡',
    title: 'Lär av jobbet',
    why: 'Några minuters samtal efteråt gör nästa jobb säkrare och enklare.',
    items: items('learn', [
      'Vi har gått igenom de fyra frågorna',
      'Förbättringar är nedskrivna och har en ansvarig',
      'Bra saker som fungerade är också nämnda',
    ]),
  },
  {
    id: 'care',
    emoji: '💛',
    title: 'Hur mår alla?',
    why: 'Ett tufft jobb eller en händelse kan sitta kvar i kroppen efteråt.',
    items: items('care', [
      'Alla har fått frågan hur de mår',
      'Den som varit med om något jobbigt har fått stöd',
      'Arbetsledaren vet om någon behöver mer stöd',
    ]),
  },
];

export type Tool = { emoji: string; title: string; text: string; steps?: string[] };

/** Andra användbara verktyg för säkert arbete. */
export const TOOLS: Tool[] = [
  {
    emoji: '⭐',
    title: 'STAR – Stanna, Tänk, Agera, Granska',
    text: 'Används före varje viktigt moment, t.ex. innan du trycker på en knapp eller öppnar en ventil.',
    steps: ['Stanna – fokusera på det du ska göra.', 'Tänk – vad ska hända, och vad gör jag om det inte gör det?', 'Agera – utför momentet.', 'Granska – blev resultatet det du väntade dig?'],
  },
  {
    emoji: '🔁',
    title: 'Trevägskommunikation',
    text: 'Säkerställer att ett viktigt besked har uppfattats rätt.',
    steps: ['Avsändaren säger beskedet tydligt.', 'Mottagaren upprepar det med egna ord.', 'Avsändaren bekräftar: "Rätt" – eller rättar.'],
  },
  {
    emoji: '👥',
    title: 'Kollegakontroll',
    text: 'En kollega kontrollerar att du gör rätt sak på rätt objekt – innan du gör det.',
    steps: ['Peka ut objektet och säg vad du tänker göra.', 'Kollegan kontrollerar mot instruktionen.', 'Utför först när ni båda är överens.'],
  },
  {
    emoji: '✋',
    title: 'Stoppa och fråga',
    text: 'Om du är osäker, något är annorlunda än planerat eller det känns fel: stoppa. Det är alltid rätt att fråga – och ingen ska kritiseras för att ha sagt stopp.',
  },
  {
    emoji: '❓',
    title: 'Ifrågasättande attityd',
    text: 'Ta inget för givet. Fråga: "Hur vet jag det här?", "Vad händer om jag har fel?" och "Stämmer det jag ser med det jag förväntade mig?"',
  },
  {
    emoji: '📍',
    title: 'Platsmarkering',
    text: 'Bocka av varje steg i instruktionen när det är gjort. Då tappar du inte bort dig om du blir avbruten.',
  },
  {
    emoji: '🪤',
    title: 'Felfällor',
    text: 'Situationer som gör att även erfarna gör fel. Känner du igen någon – var extra noga och använd verktygen ovan.',
    steps: ['Tidspress och stress', 'Störningar och avbrott', 'Ny, ovan eller sällan gjord uppgift', 'Trötthet, hunger eller oro', 'Otydliga eller felaktiga instruktioner', 'Rutin och övertro – "det har alltid gått bra"', 'Byte av personal eller skift mitt i arbetet'],
  },
  {
    emoji: '🔄',
    title: 'Överlämning',
    text: 'När arbetet tas över av någon annan, t.ex. vid skiftbyte.',
    steps: ['Vad är gjort och vad återstår?', 'Vad är annorlunda än normalt – låsningar, avvikelser, provisorier?', 'Vad ska nästa person hålla extra koll på?', 'Mottagaren upprepar och frågar tills allt är klart.'],
  },
];

export const BRIEF_ITEM_IDS = allItemIds(BRIEFING);
export const DEBRIEF_ITEM_IDS = allItemIds(DEBRIEFING);

export const WORK_LINKS = [{ title: 'Arbetsmiljöverket', source: 'av.se – regler och stöd för arbetsmiljöarbetet', url: 'https://www.av.se/' }];
