// MALL – fyll i allt inom [hakparenteser] och låt gärna en jurist eller ert dataskyddsombud granska.
// Höj PRIVACY_VERSION när policyn ändras i sak, så att användare kan ombes samtycka på nytt.

// 2026-12-11: nytt avsnitt "Om du tipsar oss" (önskemål via mejl).
// 2026-12-11b: drönarrapporten (Rapportera det som avviker) – positionen kan sparas i en lokal logg.
// 2026-12-11c: personuppgiftsansvarig ifylld (Xactcuts AB), Firestore i eur3, inloggningen via
//   Firebase Authentication i USA (Data Privacy Framework och standardavtalsklausuler), och
//   konton som inte använts på 24 månader (påminnelse först, ingen automatisk radering).
// 2026-12-13: drönarrapportens flygväg på karta (kartrutor från OpenFreeMap) och kartbilden som bilaga.
// 2026-12-16: första versionen utan konton (beslut 2026-12-16), läst av ägaren. Avsnitten om konto, Firestore,
//   eur3, USA-överföringen, säkerhetskopior och 24 månader är flyttade till ACCOUNT_SECTIONS nedan. Nytt: "Det du
//   sparar finns bara på din telefon" (med ansvaret för en nedladdad fil), Jag är i säkerhet och Vatten i kris
//   under Din position, och en platshållare för den rättsliga grunden för mejlen i Tipsa oss.
// 2026-12-17: köp av Premium via Google Play. Nytt avsnitt "Om du köper Premium" (Googles tekniska loggar och
//   ordrarna i Play Console), och förbehåll i "Det du sparar finns på din telefon" och "Dina rättigheter".
export const PRIVACY_VERSION = '2026-12-17';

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
    title: 'Det du sparar finns på din telefon',
    body: [
      'Appen har inga konton. Det du sparar – till exempel planer, loggar, nödkortet och checklistor – finns bara på din telefon, om du inte själv delar det. Vi kan inte se det, och appen skickar det aldrig till oss. Vad som gäller för köp står under "Om du köper Premium".',
      'En del av det kan vara hälsouppgifter, som enligt dataskyddsförordningen (GDPR) är känsliga personuppgifter.',
      'Under Inställningar → Dina data kan du ladda ner allt som en fil eller radera det. Det raderas också när du avinstallerar appen.',
      'På Android är appen inställd så att det du sparar inte följer med i telefonens säkerhetskopia till molnet.',
      'Appen har ingen reklam och ingen spårning, och vi analyserar inte hur du använder den. Ett undantag är Googles köpbibliotek, som skickar tekniska loggar till Google när det används. Läs mer under "Om du köper Premium".',
      'Laddar du ner dina data bestämmer du själv var filen sparas, och då ansvarar du för den.',
    ],
  },
  {
    title: 'Din position',
    body: [
      'Sjöräddning, Fjällsäkerhet, Fjällkartan, Håll mig i handen, Jag är i säkerhet, Vatten i kris, hjärtstartarkartan och drönarrapporten kan använda telefonens position, men bara om du tillåter det. Positionen sparas aldrig hos oss, och i appen bara om du själv sparar en drönarrapport i loggen.',
      'Drönarrapporten (Rapportera det som avviker): positionen skrivs in i rapporten, som du själv kopierar, delar, skickar via sms eller klistrar in hos Polisen – appen skickar aldrig något själv. Väljer du att spara rapporten i loggen sparas den, med positionen, bara på din telefon. Du kan radera den i loggen eller med "Rensa data på den här telefonen" under Inställningar.',
      'Flygvägen i drönarrapporten: kartan visar området runt din position. För att visa den hämtas kartrutor för det området från OpenFreeMap (tiles.openfreemap.org), som alltså ser vilket område kartan visar men inte din exakta position eller punkterna du trycker ut. Punkterna står i rapporttexten. Kartbilden sparas bara tillfälligt i telefonen, följer med som bilaga bara om du själv mejlar eller delar rapporten, och raderas när du sparar eller raderar rapporten. Den sparas aldrig i loggen.',
      'Sjöräddning, Fjällsäkerhet och Håll mig i handen: positionen visas bara på skärmen. Den lämnar telefonen bara om du själv väljer att dela den via sms. Ringer du 112 kan telefonen skicka positionen till larmcentralen.',
      'Jag är i säkerhet: om du väljer att ta med din position läggs en kartlänk in i sms:et. Sms:et skickas från din egen telefon till de kontakter du själv väljer, och aldrig till oss.',
      'Vatten i kris: väljer du "Använd min position" används positionen bara för att sortera listan efter avstånd. Den finns bara i telefonens minne medan du använder sidan och sparas aldrig. För att visa kartan hämtas kartrutor för området du tittar på från OpenFreeMap (tiles.openfreemap.org), som alltså ser vilket område kartan visar men inte din exakta position.',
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
      // KONTROLLERA: jurist – rättslig grund för att behandla mejlen (gissa inte), ta sedan bort hakparentesen.
      'Rättslig grund: [Ange rättslig grund].',
    ],
  },
  {
    title: 'Om du köper Premium',
    body: [
      'Köpet och betalningen sköts av Google Play enligt Googles villkor. Vi ser aldrig dina kortuppgifter.',
      'Om köpet sparar appen bara produktens id och tiden för den senaste kontrollen, och det finns bara på din telefon. När du påbörjar ett köp sparas bara starttiden, tills köpet är klart eller avbrutet, i högst 3 dagar.',
      'För köp använder appen Googles köpbibliotek. Det skickar tekniska loggar till Google: telefonmodell, Android-version, appversion, språk, land, nätverkstyp, mobiloperatör och resultatet av anropen till Google Play.',
      'Biblioteket används bara när du öppnar Nivåer, trycker på Återställ köp, köper Premium eller redan har Premium. Har du påbörjat ett köp kontrollerar appen det när du öppnar appen, i högst 3 dagar. Har du Premium räcker det med en kontroll per dygn när du öppnar appen. Loggarna kan skickas en stund efteråt.',
      // KONTROLLERA: vilka uppgifter om köparen och köpet som syns i Play Console (gissa inte), ta sedan bort hakparentesen.
      'Xactcuts AB kan se ordrarna för Premium i Google Play Console. [Ange vilka uppgifter som syns där.]',
      // KONTROLLERA: jurist – rättslig grund och lagringstid för ordrarna (gissa inte), ta sedan bort hakparenteserna.
      'Rättslig grund för ordrarna: [Ange rättslig grund]. Så länge sparas de: [Ange lagringstid].',
    ],
  },
  {
    title: 'Dina rättigheter',
    body: [
      // KONTROLLERA: jurist – om en order kan raderas på begäran eller måste sparas (t.ex. för bokföringen).
      `Du har rätt att få veta vilka uppgifter vi har om dig, och att få dem rättade eller raderade. I den här versionen gäller det mejl du har skickat till oss och, om du har köpt Premium, dina ordrar i Google Play Console. Kontakta oss på ${CONTROLLER.email}. För uppgifter som Google har om ditt köp vänder du dig till Google.`,
      'Det som finns sparat på telefonen bestämmer du själv över under Inställningar.',
      'Om du är missnöjd med hur vi behandlar dina uppgifter kan du klaga till Integritetsskyddsmyndigheten (IMY), imy.se.',
    ],
  },
  {
    title: 'Barn och unga',
    body: ['Allt i appen fungerar utan konto hos REDO, även för dig som är under 13 år.'],
  },
  {
    title: 'Appen ersätter inte vård',
    body: [
      'Appen är ett stöd och ersätter inte kontakt med vården. Vi läser inte det du skriver och kan inte se om du mår dåligt. Vid akut fara – ring 112.',
    ],
  },
];

/**
 * Avsnitten om konton (policyn till och med version 2026-12-13), ordagrant.
 * Visas INTE i appen: första versionen har inga konton (beslut 2026-12-16, `ACCOUNTS_ENABLED = false`).
 * När konton och Firebase kopplas in: lägg tillbaka avsnitten i POLICY (efter "Om du köper Premium"), anpassa
 * "Det du sparar finns på din telefon", "Dina rättigheter" och "Barn och unga" (originaltexterna står
 * sist här), kontrollera allt mot DATASKYDD.md och höj PRIVACY_VERSION.
 * Säkerhetsplanerna och substansloggen sparas bara lokalt även med konton (beslut 2026-12-16) –
 * ta bort dem ur listan "Det du själv för in" när avsnitten återinförs.
 */
export const ACCOUNT_SECTIONS: PolicySection[] = [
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
  // Originaltexterna för avsnitt som har skrivits om för första versionen:
  {
    title: 'Du kan använda mycket utan konto',
    body: [
      'Krisstöd, stödlinjer, övningar, artiklar, första hjälpen och HLR fungerar utan konto. Då sparar vi inga uppgifter om dig på våra servrar.',
      'Vissa saker, som checklistor och testresultat, kan sparas lokalt på din telefon. Du kan rensa dem när du vill under Inställningar.',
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
];
