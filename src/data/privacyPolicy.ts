// MALL – fyll i allt inom [hakparenteser] och låt gärna en jurist eller ert dataskyddsombud granska.
// Höj PRIVACY_VERSION när policyn ändras i sak, så att användare kan ombes samtycka på nytt.

// 2026-12-11: nytt avsnitt "Om du tipsar oss" (önskemål via mejl).
// 2026-12-11b: drönarrapporten (Rapportera det som avviker) – positionen kan sparas i en lokal logg.
// 2026-12-11c: personuppgiftsansvarig ifylld (Xactcuts AB), Firestore i eur3, inloggningen via
//   Firebase Authentication i USA (Data Privacy Framework och standardavtalsklausuler), och
//   konton som inte använts på 24 månader (påminnelse först, ingen automatisk radering).
// 2026-12-13: drönarrapportens flygväg på karta (kartrutor från OpenFreeMap) och kartbilden som bilaga.
export const PRIVACY_VERSION = '2026-12-13';

export const CONTROLLER = {
  name: 'Xactcuts AB',
  orgNo: '559566-3815',
  email: 'kontakt@getredo.app',
  address: 'Fyrbovägen 3, 747 44 Gimo',
};

export type PolicySection = { title: string; body: string[] };

export const POLICY: PolicySection[] = [
  {
    title: 'Vem ansvarar för dina uppgifter?',
    body: [
      `${CONTROLLER.name} (org.nr ${CONTROLLER.orgNo}) är personuppgiftsansvarig för behandlingen av dina personuppgifter i appen. Du når oss på ${CONTROLLER.email} eller ${CONTROLLER.address}.`,
    ],
  },
  {
    title: 'Du kan använda mycket utan konto',
    body: [
      'Krisstöd, stödlinjer, övningar, artiklar, första hjälpen och HLR fungerar utan konto. Då sparar vi inga uppgifter om dig på våra servrar.',
      'Vissa saker, som checklistor och testresultat, kan sparas lokalt på din telefon. Du kan rensa dem när du vill under Inställningar.',
    ],
  },
  {
    title: 'Din position',
    body: [
      'Sjöräddning, Fjällsäkerhet, Fjällkartan, Håll mig i handen, hjärtstartarkartan och drönarrapporten kan använda telefonens position, men bara om du tillåter det. Positionen sparas aldrig hos oss, och i appen bara om du själv sparar en drönarrapport i loggen.',
      'Drönarrapporten (Rapportera det som avviker): positionen skrivs in i rapporten, som du själv kopierar, delar, skickar via sms eller klistrar in hos Polisen – appen skickar aldrig något själv. Väljer du att spara rapporten i loggen sparas den, med positionen, bara på din telefon. Du kan radera den i loggen eller med "Rensa data på den här telefonen" under Inställningar.',
      'Flygvägen i drönarrapporten: kartan visar området runt din position. För att visa den hämtas kartrutor för det området från OpenFreeMap (tiles.openfreemap.org), som alltså ser vilket område kartan visar men inte din exakta position eller punkterna du trycker ut. Punkterna står i rapporttexten. Kartbilden sparas bara tillfälligt i telefonen, följer med som bilaga bara om du själv mejlar eller delar rapporten, och raderas när du sparar eller raderar rapporten. Den sparas aldrig i loggen.',
      'Sjöräddning, Fjällsäkerhet och Håll mig i handen: positionen visas bara på skärmen. Den lämnar telefonen bara om du själv väljer att dela den via sms. Ringer du 112 kan telefonen skicka positionen till larmcentralen.',
      // KONTROLLERA: Overpass API:s villkor och var servrarna finns, ta sedan bort hakparentesen.
      'Hjärtstartarkartan: för att hitta hjärtstartare skickas din ungefärliga position (avrundad till ca 100 m) till OpenStreetMaps söktjänst Overpass API (overpass-api.de). [Kontrollera tjänstens villkor och var servrarna finns.]',
      // KONTROLLERA: OpenFreeMaps och AWS (Mapzen Terrain Tiles) villkor och var servrarna finns, ta sedan bort hakparentesen.
      'Fjällkartan: din position visas bara på kartan i telefonen och skickas inte. För att visa kartan hämtas kartrutor för området du tittar på från OpenFreeMap (tiles.openfreemap.org) och terrängdata från Amazon Web Services (Mapzen Terrain Tiles). Tjänsterna ser alltså vilket område kartan visar, men inte din exakta position. Stugor, rastskydd och hjälptelefoner följer med appen och hämtas inte. Sparade kartområden finns bara i telefonen. [Kontrollera tjänsternas villkor och var servrarna finns.]',
    ],
  },
  {
    title: 'Om du tipsar oss',
    body: [
      'Trycker du på "Saknar du något? Tipsa oss" skickas mejlet från din egen mejlapp och innehåller bara det du själv skriver, plus appversion och plattform. Vi får då också din e-postadress. Vi använder den bara för att svara dig och raderar mejlet när ärendet är klart.',
    ],
  },
  {
    title: 'Vilka uppgifter sparar vi om du skapar ett konto?',
    body: [
      'Kontouppgifter: e-postadress, det namn du väljer och ett krypterat lösenord.',
      'Det du själv för in: humörincheckningar med taggar och anteckningar, din säkerhetsplan och trygghetsplan med kontakter, och loggar om alkohol, droger och nikotin.',
      'Uppgift om när och vilken version av policyn du har samtyckt till.',
      'Flera av uppgifterna är hälsouppgifter, som enligt dataskyddsförordningen (GDPR) är känsliga personuppgifter.',
    ],
  },
  {
    title: 'Varför och med vilket stöd?',
    body: [
      'Vi behandlar uppgifterna för att du ska kunna spara och se din egen historik och dina planer i appen – inget annat.',
      'Rättslig grund: ditt uttryckliga samtycke (artikel 6.1 a och 9.2 a i GDPR). Du kan när som helst återkalla samtycket genom att radera din data eller ditt konto under Inställningar.',
      'Vi säljer aldrig dina uppgifter, använder dem inte för reklam och delar dem inte med andra än de leverantörer som behövs för att driva tjänsten.',
    ],
  },
  {
    title: 'Var lagras uppgifterna?',
    body: [
      'Uppgifterna lagras hos Google Firebase (Google Ireland Ltd), som är vårt personuppgiftsbiträde. Databasen (Cloud Firestore) ligger i eur3, Googles europeiska multiregion med datacenter inom EU.',
      'Inloggningen sköts av Firebase Authentication. Dina inloggningsuppgifter behandlas då i USA, med stöd av EU–U.S. Data Privacy Framework och EU-kommissionens standardavtalsklausuler.',
      'Uppgifterna är skyddade med kryptering vid överföring och regler som gör att bara du kan läsa din egen data.',
    ],
  },
  {
    title: 'Hur länge sparas uppgifterna?',
    body: [
      // KONTROLLERA: hur länge Google sparar raderad Firestore-data i säkerhetskopior (Google Cloud-villkoren, se DATASKYDD.md), ta sedan bort hakparentesen.
      'Så länge du har ett konto. När du raderar din data eller ditt konto tas uppgifterna bort direkt från databasen. Säkerhetskopior hos leverantören rensas inom [ange tid, t.ex. 30 dagar].',
      'Har ett konto inte använts på 24 månader kan vi skicka en påminnelse till din e-postadress. Kontot raderas inte automatiskt – vi raderar det tidigast när du har fått påminnelsen och haft tid att svara.',
    ],
  },
  {
    title: 'Dina rättigheter',
    body: [
      'Du har rätt att få tillgång till dina uppgifter, få dem rättade, raderade och att få ut dem i ett maskinläsbart format (dataportabilitet). Mycket av detta kan du göra själv under Inställningar.',
      'Du har rätt att återkalla ditt samtycke. Det påverkar inte behandling som skett innan.',
      'Om du är missnöjd med hur vi behandlar dina uppgifter kan du klaga till Integritetsskyddsmyndigheten (IMY), imy.se.',
    ],
  },
  {
    title: 'Barn och unga',
    body: [
      'För att skapa ett konto behöver du vara minst 13 år, eller ha samtycke från en vårdnadshavare. Du som är under 13 år kan använda allt i appen som inte kräver konto, till exempel BRIS och känsloövningarna.',
    ],
  },
  {
    title: 'Appen ersätter inte vård',
    body: [
      'Appen är ett stöd och ersätter inte kontakt med vården. Vi läser inte det du skriver och kan inte se om du mår dåligt. Vid akut fara – ring 112.',
    ],
  },
];
