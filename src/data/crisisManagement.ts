// Krishantering – att ta hand om någon annan efter en traumatisk händelse.
//
// Underlag (kontrollerat 2026-11-29, stödlinjerna 2026-12-13):
// - Socialstyrelsen, "Krisstöd vid allvarlig händelse" (2018): psykologisk första hjälp, Hobfolls fem
//   principer (säkerhet, lugn, självtillit, samhörighet, hopp), proaktiv uppföljning, screening efter
//   ca en månad och att avstå från psykologisk debriefing med enskilda.
// - 1177, "Att hamna i kris" och "Råd till dig som varit med om en allvarlig händelse".
// - Arbetsmiljöverket, "Första hjälpen och krisstöd" (AFS 2023:2) och anmälan enligt AML 3 kap. 3 a §.
// - Svenska kyrkan (jourhavande präst) och Brottsofferjouren.
// Låt någon med kunskap om krisstöd och arbetsrätt granska texterna före publicering.
import type { Helpline } from './support';

export type RoleId = 'fellow' | 'colleague' | 'manager';
export type PhaseId = 'now' | 'days' | 'weeks' | 'later';

export type Step = { title: string; text: string };
export type Phase = { steps: Step[]; say?: string[]; avoid?: string[] };
export type Role = {
  id: RoleId;
  emoji: string;
  title: string;
  who: string;
  intro: string;
  phases: Record<PhaseId, Phase>;
};

export const PHASES: { id: PhaseId; label: string; when: string }[] = [
  { id: 'now', label: 'Direkt', when: 'De första timmarna' },
  { id: 'days', label: 'Första dygnen', when: 'Dag 1–7' },
  { id: 'weeks', label: 'Veckorna efter', when: 'Upp till ca en månad' },
  { id: 'later', label: 'Längre sikt', when: 'Månader och årsdagar' },
];

export const PRINCIPLES = [
  { emoji: '🛡️', title: 'Säkerhet', text: 'Se till att personen är i säkerhet och känner sig trygg – fysiskt och känslomässigt.' },
  { emoji: '🌊', title: 'Lugn', text: 'Hjälp personen att landa. Din lugna närvaro smittar av sig.' },
  { emoji: '💪', title: 'Egen kraft', text: 'Låt personen bestämma det hen kan. Det stärker känslan av kontroll.' },
  { emoji: '🤝', title: 'Samhörighet', text: 'Hjälp personen i kontakt med närstående och andra som kan stötta.' },
  { emoji: '🌅', title: 'Hopp', text: 'Förmedla att de flesta reaktioner avtar med tiden, och att hjälp finns.' },
];

export const ROLES: Role[] = [
  // ---- Medmänniska ------------------------------------------------------------
  {
    id: 'fellow',
    emoji: '🤝',
    title: 'Medmänniska',
    who: 'Vän, anhörig, granne eller förbipasserande',
    intro: 'Du behöver inte vara expert. Det som hjälper mest är att någon finns där, lyssnar och hjälper till med det praktiska.',
    phases: {
      now: {
        steps: [
          { title: 'Säkerhet först', text: 'Ring 112 om någon är skadad eller i fara. Utsätt inte dig själv för fara – din säkerhet går först.' },
          { title: 'Gå fram lugnt', text: 'Säg vem du är och att du stannar. Sätt dig gärna i samma höjd som personen och tala lugnt och enkelt.' },
          { title: 'Ta hand om kroppen', text: 'Chockade fryser ofta. Ge en filt eller jacka, något att dricka och en plats att sitta. Flytta bort från åskådare och kameror.' },
          { title: 'Stanna kvar', text: 'Lämna inte en chockad person ensam. Du behöver inte säga så mycket – det räcker att du är där. Det är okej att vara tyst tillsammans.' },
          { title: 'Lyssna – pressa inte', text: 'Vill personen berätta, så lyssna. Men be hen inte beskriva detaljer. Fråga hellre: ”Vad behöver du just nu?”' },
          { title: 'Hjälp kroppen att lugna sig', text: 'Andas lugnt själv så att hen kan följa dig – in genom näsan, långsamt ut genom munnen. Hjälp hen till nuet: ”Känn fötterna mot marken.”' },
          { title: 'Ge enkel och sann information', text: 'Berätta vad som händer nu och härnäst. Gissa inte och lova inget du inte vet.' },
          { title: 'Koppla ihop med närstående', text: 'Hjälp till att ringa någon personen litar på. Låt inte en chockad person köra bil eller åka hem ensam.' },
        ],
        say: [
          '”Jag heter … och jag stannar här med dig.”',
          '”Du är i säkerhet nu.”',
          '”Det är vanligt att skaka och frysa. Det är kroppens sätt att reagera.”',
          '”Vill du att jag ringer någon åt dig?”',
        ],
        avoid: [
          '”Det kunde ha varit värre.”',
          '”Jag vet precis hur du känner.”',
          '”Du måste vara stark.”',
          'Att fråga ut om detaljer eller skuld.',
          'Att filma, fotografera eller dela något i sociala medier.',
        ],
      },
      days: {
        steps: [
          { title: 'Hör av dig – vänta inte', text: 'Den som är i kris orkar sällan höra av sig själv. Ta kontakt, gärna flera gånger. Försök igen även om du blev avvisad förra gången.' },
          { title: 'Erbjud konkret hjälp', text: '”Ska jag handla åt dig?” är lättare att säga ja till än ”Säg till om du behöver något”. Laga mat, hämta barn, sov över, följ med till polis eller vård.' },
          { title: 'Lyssna utan att ge råd', text: 'Du måste inte ha en lösning. Låt personen berätta samma sak flera gånger om hen vill – det är ett sätt att förstå det som hänt.' },
          { title: 'Berätta att reaktionerna är vanliga', text: 'Sömnsvårigheter, minnesbilder, oro och trötthet är vanligt efter något svårt. Hos de flesta avtar det med tiden.' },
          { title: 'Hjälp till med vardagen', text: 'Uppmuntra sömn, regelbunden mat, rörelse och att vara med andra. Avråd vänligt från alkohol för att kunna sova.' },
          { title: 'Skydda mot bilder och medier', text: 'Upprepade bilder och filmer från händelsen kan förvärra reaktionerna. Hjälp personen att ta paus från nyheter och sociala medier och att säga nej till intervjuer.' },
          { title: 'Tänk på barnen', text: 'Finns det barn i familjen? Hjälp till så att de får trygghet, vanliga rutiner och ärlig information som passar deras ålder.' },
        ],
        say: [
          '”Jag tänker på dig. Du behöver inte svara.”',
          '”Jag kommer förbi med mat i kväll – passar det?”',
          '”Du får prata om det hur mycket eller lite du vill.”',
        ],
        avoid: ['Att sluta höra av sig för att man ”inte vill störa”.', 'Att jämföra med egna upplevelser.', 'Att ta över allt – låt personen bestämma det hen kan.'],
      },
      weeks: {
        steps: [
          { title: 'Fortsätt finnas där', text: 'När de första dagarna har gått får många mindre stöd, fast behovet finns kvar. Fortsätt höra av dig.' },
          { title: 'Fråga hur det faktiskt går', text: 'Fråga hur hen sover, äter och orkar – och lyssna på svaret.' },
          { title: 'Lägg märke till riktningen', text: 'Minskar reaktionerna är det ett gott tecken. Finns de kvar, ökar eller gör vardagen svår efter ungefär en månad är det dags att söka vård.' },
          { title: 'Hjälp till att söka hjälp', text: 'Erbjud dig att boka tid på vårdcentralen, ringa 1177 tillsammans eller följa med.' },
          { title: 'Bjud in till vanliga saker', text: 'En promenad, en fika, en film. Utan krav – det hjälper att känna sig som vanligt en stund.' },
        ],
      },
      later: {
        steps: [
          { title: 'Kom ihåg svåra datum', text: 'Årsdagen, begravningen, en rättegång eller en högtid. Hör av dig då – det betyder mycket.' },
          { title: 'Reaktioner kan komma sent', text: 'Ibland kommer reaktionen långt efteråt. Ta det på allvar även om det gått lång tid.' },
          { title: 'Respektera takten', text: 'En del vill prata länge, andra inte alls. Båda är okej.' },
          { title: 'Uppmuntra behandling om hen fastnar', text: 'Undviker hen platser och människor, isolerar sig, dricker mer eller mår sämre – uppmuntra kontakt med vården. Det finns behandling som hjälper vid traumareaktioner.' },
        ],
      },
    },
  },

  // ---- Medarbetare ------------------------------------------------------------
  {
    id: 'colleague',
    emoji: '👥',
    title: 'Medarbetare',
    who: 'Kollega till den som har drabbats',
    intro: 'Som kollega kan du ge trygghet direkt och vara ett viktigt stöd när personen kommer tillbaka till jobbet. Ansvaret för krisstödet ligger hos arbetsgivaren – säg alltid till chefen.',
    phases: {
      now: {
        steps: [
          { title: 'Larma', text: 'Ring 112 vid skada eller fara. Följ arbetsplatsens rutin och meddela chef eller arbetsledning direkt.' },
          { title: 'Ta kollegan till en lugn plats', text: 'Bort från platsen, kunder och nyfikna. Stanna hos hen.' },
          { title: 'Värme, vatten och sitta ner', text: 'Ge en jacka eller filt och något att dricka. Berätta enkelt vad som händer nu.' },
          { title: 'Lyssna utan att fråga ut', text: 'Vill kollegan prata, så lyssna. Be inte om detaljer.' },
          { title: 'Avlasta', text: 'Ta över telefon, kunder och uppgifter så att kollegan slipper tänka på jobbet.' },
          { title: 'Ingen åker hem ensam', text: 'Se till att kollegan inte kör bil eller åker hem ensam i chock. Ordna skjuts eller sällskap tillsammans med chefen.' },
          { title: 'Sprid inget', text: 'Dela inte bilder, namn eller rykten i chattar och sociala medier. Låt chefen informera.' },
        ],
        say: ['”Jag stannar med dig.”', '”Jag tar hand om dina samtal – tänk inte på jobbet nu.”', '”Vill du att jag ringer någon?”'],
        avoid: ['Att låta kollegan gå tillbaka till arbetet direkt.', 'Att spekulera om vems fel det var.', 'Att lämna hen ensam.'],
      },
      days: {
        steps: [
          { title: 'Hör av dig om kollegan är ledig', text: 'Ett kort sms räcker. Säg att du tänker på hen och att hen inte behöver svara.' },
          { title: 'Var med på samlingen', text: 'Delta när chefen samlar gruppen. Lyssna på andra – alla reagerar olika.' },
          { title: 'När kollegan kommer tillbaka', text: 'Hälsa som vanligt och säg något enkelt. Att låtsas som att inget har hänt känns ofta värre.' },
          { title: 'Låt hen styra samtalet', text: 'Kollegan bestämmer hur mycket hen vill prata om det. Fråga hellre ”Hur är det i dag?”.' },
          { title: 'Avlasta – men ta inte ifrån', text: 'Erbjud hjälp med tunga eller svåra uppgifter. Vanliga rutiner och meningsfulla uppgifter hjälper många att återhämta sig.' },
        ],
        say: ['”Skönt att se dig. Jag finns här om du vill prata – och om du inte vill.”', '”Säg till om något känns tungt, så hjälps vi åt.”'],
        avoid: ['Att undvika kollegan för att man inte vet vad man ska säga.', 'Att ställa nyfikna frågor om detaljer.'],
      },
      weeks: {
        steps: [
          { title: 'Lägg märke till förändringar', text: 'Trötthet, irritation, fler misstag, frånvaro, isolering eller mer alkohol kan vara tecken på att det är tungt. Prata med kollegan, och säg till chefen om du är orolig.' },
          { title: 'Fortsätt inkludera', text: 'Fråga med på lunch och fika, även om svaret ibland är nej.' },
          { title: 'Du kan också reagera', text: 'Var du med vid händelsen kan du få egna reaktioner. Prata med chefen eller företagshälsovården – du har också rätt till stöd.' },
        ],
      },
      later: {
        steps: [
          { title: 'Uppmärksamma årsdagen', text: 'Ett ord eller en blomma kan betyda mycket.' },
          { title: 'Var uppmärksam vid liknande situationer', text: 'Något som påminner om händelsen kan väcka starka minnen, även lång tid efteråt.' },
          { title: 'Uppmuntra stöd', text: 'Släpper inte reaktionerna, uppmuntra kontakt med företagshälsovården eller vårdcentralen.' },
        ],
      },
    },
  },

  // ---- Chef -------------------------------------------------------------------
  {
    id: 'manager',
    emoji: '🧭',
    title: 'Chef',
    who: 'Du har ansvar för personal',
    intro: 'Som arbetsgivare har du ansvar för att det finns krisstöd – psykiskt och socialt omhändertagande – efter allvarliga händelser (Arbetsmiljöverket, AFS 2023:2). Ditt lugn och din tydlighet gör stor skillnad.',
    phases: {
      now: {
        steps: [
          { title: 'Säkerhet och larm', text: 'Kontrollera att 112 är larmat, att ingen är kvar i fara och att första hjälpen ges. Följ er kris- och beredskapsplan.' },
          { title: 'Ta ledningen – synligt och lugnt', text: 'Fördela uppgifter tydligt: vem har kontakt med räddningstjänst och polis, vem tar hand om de drabbade, vem svarar i telefon.' },
          { title: 'Samla och skydda de drabbade', text: 'Samla dem på en lugn plats, avskilt från media och nyfikna. Se till att de får värme, dryck och sällskap. Ingen ska lämnas ensam.' },
          { title: 'Kalla in stöd', text: 'Kontakta företagshälsovården eller er krisstödsresurs. Vid större händelser kan kommunens krisstödsgrupp (POSOM) bli aktuell.' },
          { title: 'Anhöriga och namn', text: 'Vid dödsfall lämnas dödsbud av polis eller vård. Gå inte ut med namn till personal eller media innan de närmast anhöriga är underrättade.' },
          { title: 'Informera personalen', text: 'Berätta sakligt vad ni vet säkert, vad ni inte vet ännu och när nästa information kommer. Be alla att inte sprida bilder och namn.' },
          { title: 'Anmäl till Arbetsmiljöverket', text: 'Dödsfall, svår personskada och allvarliga tillbud ska anmälas utan dröjsmål – helst samma dag (arbetsmiljölagen 3 kap. 3 a §). Är du osäker, anmäl ändå.' },
          { title: 'Ordna hemfärd', text: 'Se till att drabbade får sällskap eller skjuts hem, och att alla vet hur de når dig under kvällen.' },
        ],
        say: [
          '”Det som har hänt är allvarligt. Vi tar hand om det här tillsammans.”',
          '”Det här vet vi just nu … Nästa information får ni klockan …”',
          '”Det är normalt att reagera starkt. Stöd finns, och ni får använda arbetstid till det.”',
        ],
        avoid: [
          'Att leta skyldiga eller börja utreda skuld på plats.',
          'Att tvinga alla att berätta om sina upplevelser i grupp.',
          'Att gå tillbaka till ”business as usual” samma dag.',
          'Att uttala sig i media innan anhöriga är underrättade.',
        ],
      },
      days: {
        steps: [
          { title: 'Kontakta varje drabbad personligen', text: 'Samma dag eller dagen efter. Fråga hur de mår och vad de behöver. Glöm inte vittnen, de som gav första hjälpen och de som var lediga.' },
          { title: 'Samla arbetsgruppen', text: 'Ge saklig information, berätta om vanliga reaktioner och vilket stöd som finns. Ingen ska behöva berätta om sina upplevelser.' },
          { title: 'Gör stödet lätt att ta emot', text: 'Boka tid hos företagshälsovården åt dem som vill, på betald arbetstid. Fråga igen senare – många tackar nej först.' },
          { title: 'Anpassa arbetet', text: 'Ge ledighet om det behövs, men erbjud också att komma tillbaka. Rutiner och arbetskamrater hjälper många. Låt ingen ensam återvända till platsen eller uppgiften direkt.' },
          { title: 'Anmäl arbetsskada', text: 'Har någon skadats – även psykiskt – ska arbetsskadan anmälas. Det görs på anmalarbetsskada.se.' },
          { title: 'Var tillgänglig och synlig', text: 'Gå runt, fråga hur det är, och säg att dörren är öppen.' },
        ],
        avoid: ['Att bara skicka ett mejl.', 'Att räkna med att den som behöver hjälp själv säger till.'],
      },
      weeks: {
        steps: [
          { title: 'Följ upp igen', text: 'Prata med alla drabbade efter en till två veckor och igen efter ungefär en månad. Det går inte att i början förutse vem som får svårast.' },
          { title: 'Hänvisa vid behov', text: 'Finns reaktionerna kvar, ökar de eller påverkar de arbetet efter ungefär en månad – hänvisa till företagshälsovården eller vården för bedömning. Tidig behandling hjälper.' },
          { title: 'Utred och åtgärda', text: 'Undersök händelsen tillsammans med skyddsombudet och vidta åtgärder så att det inte händer igen. Berätta för personalen vad som görs.' },
          { title: 'Var flexibel', text: 'Anpassa tempo, arbetsuppgifter och schema under en period.' },
          { title: 'Ta hand om dig själv', text: 'Chefer påverkas också. Prata med din egen chef, HR eller företagshälsovården.' },
        ],
      },
      later: {
        steps: [
          { title: 'Uppmärksamma årsdagar', text: 'Planera minnesstund eller annan uppmärksamhet tillsammans med de drabbade – inte över deras huvuden.' },
          { title: 'Rehabilitering', text: 'Är någon sjukskriven har arbetsgivaren ansvar för arbetsanpassning och rehabilitering. Håll kontakten och planera återgången tillsammans.' },
          { title: 'Utvärdera krisplanen', text: 'Vad fungerade och vad behöver bli bättre? Uppdatera rutinerna och informera alla.' },
          { title: 'Förbered nästa gång', text: 'Se till att chefer har grundläggande kunskap i krisstöd och att planen övas.' },
        ],
      },
    },
  },
];

/** Det Arbetsmiljöverket kräver i förväg – visas för chefer. */
export const EMPLOYER_PREP = [
  'Bedöm vilka risker verksamheten har och vilket behov av första hjälpen och krisstöd som kan uppstå.',
  'Ha rutiner klara i förväg: vem gör vad, vad görs och hur – till exempel att ringa ambulans och kontakta anhöriga.',
  'Utse vem som ansvarar och se till att alla vet vem det är.',
  'Informera alla som arbetar hos er – även inhyrda och praktikanter – om rutinerna.',
  'Se till att chefer har grundläggande kunskap om krisstöd.',
  'Gå igenom och öva planen regelbundet. Det är inget man gör en gång.',
];

export const REACTIONS = [
  'Chock, overklighet eller att känna sig bedövad',
  'Gråt, skakningar, frysa, illamående eller hjärtklappning',
  'Minnesluckor – eller minnesbilder som tränger sig på',
  'Svårt att sova, äta eller koncentrera sig',
  'Oro, rädsla, ilska, skuld eller skam',
  'Ett stort behov av att prata – eller inte alls',
];

export const WARNING_SIGNS = [
  'Tankar på att inte vilja leva. Ring 112 vid akut fara och lämna inte personen ensam.',
  'Personen är förvirrad eller klarar inte att ta hand om sig själv.',
  'Reaktionerna minskar inte, ökar eller gör vardagen svår efter ungefär en månad.',
  'Personen undviker så mycket som påminner om händelsen att livet blir begränsat.',
  'Alkohol, droger eller lugnande medel används för att stå ut.',
  'Barn som går tillbaka i utvecklingen, blir klängiga eller bråkiga under längre tid.',
];

export const CHILDREN = [
  'Var ärlig med vad du vet och inte vet, med ord som passar barnets ålder.',
  'Fråga vad barnet redan vet och undrar över – barn ser och hör ofta mer än vuxna tror.',
  'Håll fast vid trygga rutiner: mat, sömn, skola och lek.',
  'Barn pendlar. De kan leka ena stunden och vara otröstliga nästa – det är vanligt.',
  'Vuxna som själva har det svårt behöver också hjälp, så att de orkar finnas för barnen.',
];

export const HELPER_CARE = [
  'Du kan också reagera – även om du ”bara” hjälpte till.',
  'Prata med någon du litar på om det du har varit med om.',
  'Sov, ät och rör på dig. Du behöver orka själv.',
  'Du behöver inte lösa allt. Det är okej att lämna över till andra.',
];

export const MYTHS = [
  {
    myth: 'Alla måste prata igenom det som hänt direkt.',
    fact: 'Nej. Att pressa någon att berätta i detalj kan störa återhämtningen. Socialstyrelsen avråder från så kallad psykologisk debriefing med enskilda. Men vanliga samtal är bra – undvik inte att prata om det.',
  },
  {
    myth: 'Starka reaktioner betyder att man har fått ett trauma för livet.',
    fact: 'Nej. Starka reaktioner är vanliga efter något svårt, och hos de flesta avtar de. Följ upp hur det går över tid.',
  },
  {
    myth: 'Den som behöver hjälp säger till själv.',
    fact: 'Ofta inte. Den som är i kris orkar sällan ta kontakt. Hör av dig – flera gånger.',
  },
];

// ---- Vidare hjälp -----------------------------------------------------------------

export const CRISIS_LINES: Helpline[] = [
  { title: '112', text: 'Akut fara, skada eller tankar på att inte vilja leva', tel: '112' },
  { title: '1177', text: 'Sjukvårdsrådgivning dygnet runt – var du kan få hjälp', tel: '1177', url: 'https://www.1177.se/liv--halsa/psykisk-halsa/att-hamna-i-kris/' },
  { title: 'Hjälplinjen', text: '90 390 · för dig som mår dåligt eller är i kris. Du kan vara anonym', tel: '90390' },
  { title: 'Självmordslinjen', text: '90101 · telefon och chatt vid självmordstankar', tel: '90101', url: 'https://mind.se' },
  { title: 'Jourhavande präst', text: 'Ring 112 och fråga efter jourhavande präst · varje kväll och natt kl. 21–06. Du behöver inte vara troende', tel: '112', url: 'https://www.svenskakyrkan.se/jourhavande-prast' },
  { title: 'Jourhavande medmänniska', text: '08-702 16 80 · samtal varje natt kl. 21–06, chatt vissa kvällar', tel: '087021680', url: 'https://jourhavande-medmanniska.se' },
  { title: 'Brottsofferjouren', text: '116 006 · gratis och anonymt stöd till brottsoffer, vittnen och anhöriga', tel: '116006', url: 'https://www.brottsofferjouren.se' },
  { title: 'SPES', text: '020-18 18 00 · för dig som har förlorat någon genom självmord', tel: '020181800' },
  { title: 'BRIS', text: '116 111 · för barn och unga under 18', tel: '116111', url: 'https://www.bris.se' },
  { title: 'BRIS för vuxna', text: '0771-50 50 50 · om du är orolig för ett barn', tel: '0771505050' },
  { title: '113 13', text: 'Information om allvarliga händelser i Sverige', tel: '11313' },
];

export const WORK_LINES: Helpline[] = [
  { title: 'Företagshälsovården', text: 'Er företagshälsovård kan ge krisstöd och samtal. Fråga chefen eller HR vilken ni har.' },
  { title: 'Arbetsmiljöverket – krisstöd', text: 'Vad arbetsgivaren ska göra vid första hjälpen och krisstöd', url: 'https://www.av.se/halsa-och-sakerhet/forsta-hjalpen-och-krisstod/' },
  {
    title: 'Anmäl till Arbetsmiljöverket',
    text: 'Dödsfall, svår skada och allvarliga tillbud – utan dröjsmål',
    url: 'https://www.av.se/arbetsmiljoarbete-och-inspektioner/arbetsgivarens-ansvar-for-arbetsmiljon/anmal-arbetsskada-dodsfall-och-allvarliga-tillbud-till-arbetsmiljoverket/',
  },
  { title: 'Kommunens krisstödsgrupp (POSOM)', text: 'Samordnar stöd vid större händelser i kommunen. Kontakta din kommun.' },
];

export const READ_MORE: { title: string; source: string; url: string }[] = [
  { title: 'Att hamna i kris', source: '1177', url: 'https://www.1177.se/liv--halsa/psykisk-halsa/att-hamna-i-kris/' },
  { title: 'Råd till dig som varit med om en allvarlig händelse', source: '1177', url: 'https://www.1177.se/liv--halsa/psykisk-halsa/rad-till-personer-som-varit-med-om-allvarliga-handelser/' },
  { title: 'Krisstöd vid allvarlig händelse', source: 'Socialstyrelsen', url: 'https://www.socialstyrelsen.se/contentassets/6e3ed383811141efa96d83bdcd6abcc9/2018-10-9.pdf' },
];
