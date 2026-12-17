# Dataskydd – var REDO:s data lagras

Kontrollerat 2026-12-05 mot Firebases officiella dokumentation. Varje uppgift har en källa (se nedan).
Det som dokumentationen inte säger står som **Anges inte** – inget är gissat.

> GRANSKA: någon med kunskap om dataskydd (GDPR) innan integritetspolicyn och konsekvensbedömningen (DPIA) skrivs klart.
> Firebase ändrar sina villkor och sidor – kontrollera igen före publicering och minst en gång per år.

## Vad REDO använder i dag

- **Används i första versionen:** Google Play Billing, för köp av Premium (se *Köp av Premium* nedan). Inga konton och ingen Firebase (beslut 2026-12-16).
- **Används när konton slås på:** Cloud Firestore och Firebase Authentication (e-post och lösenord). Firebase-projektet är inte skapat än (`firebaseConfig.js` har platshållare). **Firestore-regionen är beslutad: `eur3`** (2026-12-05).
- **Används inte än:** Cloud Messaging och Cloud Functions. De finns inte i koden. De står med i tabellen som underlag inför ett beslut.
- **Ingen Firebase alls:** allt som bara sparas lokalt på telefonen (`LOCAL_PREFIXES` i `src/data/userData.ts`) – till exempel nödkortet, Min trygga krets och Jag är i säkerhet.

## Tabell

| Tjänst | Vilken data | Var den lagras och behandlas | Går EU-region att välja? | Hur länge den sparas |
|---|---|---|---|---|
| **Cloud Firestore** | **I REDO:** profil och samtycke (`users/{uid}`), humördagbok (`moods`), alkohol- och drogloggen (`substanceLog`) och säkerhetsplanerna (`safetyPlan/main`, `safetyPlan/child`). Detta är **hälsodata** (art. 9). Firebase listar inte Firestore i sin tabell över slutanvändardata [1]. | I `eur3`, alltså Belgien och Nederländerna med ett vittne i Finland [3]. Privacy-sidan räknar Firestore till de globala tjänsterna [1], men platsvalet styr var databasen ligger [3]. | **Ja – beslutat: `eur3`.** Multiregionen har läs- och skrivrepliker i `europe-west1` (Belgien) och `europe-west4` (Nederländerna) och ett vittne i `europe-north1` (Finland) [3]. Den är vald för driftsäkerhet, eftersom REDO är ett larmsystem. Platsen väljs när databasen skapas och **kan aldrig ändras efteråt** [3]. | **Anges inte** på privacy-sidan [1]. Firestore lyder under Google Cloud-villkoren, inte under Firebases DPST [2], och de villkoren är inte lästa. **I REDO:** tills användaren raderar sin data eller sitt konto (`deleteUserData`, `deleteAccount`). |
| **Firebase Authentication** | E-postadress och lösenord. Firebase anger också: telefonnummer (används inte i REDO), user agent och IP-adresser [1]. | **Bara i USA.** "Firebase Authentication processes data exclusively in the United States." [1] | **Nej.** Tjänsten körs bara från datacenter i USA [1]. Överföringen sker under EU-U.S. Data Privacy Framework [1]. | IP-adresser: "a few weeks" [1]. Övriga inloggningsuppgifter: tills användaren raderas. Därefter tas de bort från drift- och backupsystem **inom 180 dagar** [1]. |
| **Cloud Messaging (FCM)** – används inte | Firebase installation IDs, för att veta vilka enheter som ska få meddelanden [1]. Innehållet i de pushnotiser som skickas. | Global tjänst: kan behandlas i vilket som helst av Googles datacenter [1]. | **Anges inte** – ingen platsval nämns för FCM [1]. | Installation ID: tills appens ägare raderar det via API. Därefter tas det bort **inom 180 dagar** [1]. Meddelanden som inte kan levereras sparas **högst 4 veckor** (det är också standard) [4]. |
| **Cloud Functions** – används inte | IP-adresser, för att köra funktioner när användaren gör något [1]. Plus den data som funktionen själv hanterar. | Varje funktion körs i den region som anges [5]. Utan val: oftast samma region som datakällan, annars `us-central1` [5]. | **Ja.** Region anges per funktion med `region` och kan ändras [5]. EU-regioner finns, bland annat `europe-west1` (Belgien) och `europe-north1` (Finland, bara 2:a generationen) [5]. Med `eur3` används `europe-west1` [5]. | IP-adresser: "only saves IP addresses temporarily" – ingen tid anges [1]. Loggar: **Anges inte**. |

## Köp av Premium (Google Play Billing)

Tillagt 2026-12-17. Underlaget är koden i `src/billing/` och `docs/PLAN_PREMIUM_BILLING.md`. Det som inte är kontrollerat står som KONTROLLERA.

| | |
|---|---|
| **Köp och betalning** | Sköts av Google Play enligt Googles villkor. REDO ser aldrig kortuppgifter och har ingen egen server för köp. RevenueCat och bibliotekets tjänst för köpkontroll (IAPKit) används inte. |
| **På telefonen** | `premium:device`: produkt-id och tid för senaste lyckade kontroll. `premium:started`: starttiden för ett påbörjat köp, högst 3 dagar. Inget kvitto och ingen köptoken. Följer med vid export och "Rensa data" (`LOCAL_PREFIXES`). |
| **Till Google** | Googles köpbibliotek (9.1.0) skickar tekniska loggar via `datatransport`: telefonmodell, Android-version, appversion, språk, land, nätverkstyp, mobiloperatör och resultatet av anropen. |
| **När** | Bara när användaren öppnar Nivåer, trycker på Återställ köp, köper, har påbörjat ett köp (högst 3 dagar) eller redan har Premium (en lyckad kontroll per dygn räcker). Loggarna kan skickas en stund efteråt. Övriga gratisanvändare berörs inte. |
| **Hos Xactcuts AB** | Ordrarna syns i Google Play Console. KONTROLLERA: vilka uppgifter om köparen och köpet som syns där. |
| **Rättslig grund och lagringstid för ordrarna** | KONTROLLERA: jurist. Även om en order kan raderas på begäran eller måste sparas (t.ex. för bokföringen). |
| **Var loggarna lagras, hur länge och Googles roll** | Anges inte – inte kontrollerat än. KONTROLLERA: jurist. |

## Villkor och överföring till USA

- **Vilka villkor gäller:** Firestore, Authentication och Cloud Functions lyder under Google Cloud Platform Terms of Service och Cloud Data Processing Addendum. Cloud Messaging lyder under Firebase Data Processing and Security Terms (DPST) [2]. Firestore och Authentication på Starter Tier har egna tilläggsvillkor [2].
- **Var data får behandlas om ingen plats väljs:** "Google may process and store Customer Data anywhere Google or its agents maintain facilities" [2]. Samma sak står på privacy-sidan [1].
- **Överföring:** Google följer EU-U.S. Data Privacy Framework [1]. DPST hänvisar också till EU:s standardavtalsklausuler (SCC) när ingen annan lösning finns, avsnitt 10.2 och 10.6 [2].
- **Roller:** REDO:s ägare är personuppgiftsansvarig och Google är personuppgiftsbiträde [1].
- **Radering när avtalet upphör (DPST, gäller FCM):** upp till 30 dagars återställningsperiod, sedan radering inom högst 180 dagar, avsnitt 6.2 [2].
- **Underbiträden:** listan finns på firebase.google.com/terms/subprocessors. Nya underbiträden meddelas 30 dagar i förväg, DPST avsnitt 11 [2].

## Vad det betyder för REDO

1. **Firestore ligger i `eur3`** (beslut 2026-12-05). Flera datacenter i Europa ger driftsäkerhet för larmet. Beslutet går inte att ändra när databasen är skapad.
2. **Authentication ligger alltid i USA.** E-post, IP-adress och user agent hamnar där. Det måste stå i integritetspolicyn och DPIA:n, med Data Privacy Framework som grund för överföringen. Hälsodata ligger inte i Authentication.
3. **Lägg aldrig hälsodata i Authentication** (till exempel i visningsnamnet), i pushnotiser eller i loggar.
4. **Om Cloud Functions används:** ange alltid en EU-region i koden, så att funktionen inte hamnar i `us-central1`.
5. **Om Cloud Messaging används:** FCM har ingen EU-region. Skicka aldrig hälsodata i en notis – bara en neutral text, till exempel "Du har en påminnelse".

## Enterprise – larmdata

| | |
|---|---|
| **Vilken data** | Namn, grupp eller rum, larmstatus ("i säkerhet" eller "ej svarat") och tidpunkt, och om personen har klarat provlarmet (ja/nej och datum). Vilka behörigheter som saknas visas bara för personen själv. Ingenting från den privata delen. |
| **Pushnotiser** | Bara larmtyp och organisationens namn, till exempel "INRYMNING – Skola123". Allt annat hämtas från servern när appen öppnas. |
| **Var** | Firestore i `eur3`. Pushnotiser går via FCM, som är en global tjänst utan EU-region [1], och vidare via Apples och Googles pushtjänster. |
| **Hur länge** | Organisationen väljer, standard 12 månader. Raderas automatiskt på servern. |
| **Position** | Bara efter uttryckligt samtycke vid varje tillfälle. Raderas när larmet är avslutat. |
| **Roller** | Organisationen är personuppgiftsansvarig. Xactcuts AB är personuppgiftsbiträde. |

## Underbiträden

| Underbiträde | Vad | Var |
|---|---|---|
| Google (Firebase: Firestore, Authentication, Cloud Messaging, Cloud Functions) | Lagring, inloggning, pushnotiser och serverfunktioner | Firestore och Functions i EU. Authentication bara i USA [1]. FCM globalt [1]. |
| Apple (Apple Push Notification service) | Levererar pushnotiser till iPhone | Anges inte – inte kontrollerat än |
| Google (Android-push via FCM) | Levererar pushnotiser till Android | Globalt [1] |

> GRANSKA: Apples villkor för pushnotiser är inte kontrollerade än.

## Källor

1. Firebase, "Privacy and Security in Firebase" – https://firebase.google.com/support/privacy (sidan ändrad 16 november 2026). Avsnitten "Examples of end-user data processed by Firebase", "US-only services", "Global services", "Data storage and processing locations" och "International Data Transfers".
2. Firebase, "Firebase Terms of Service" – https://firebase.google.com/terms (ändrad 4 december 2026). Firebase Data Processing and Security Terms – https://firebase.google.com/terms/data-processing-terms (ändrad 21 augusti 2024), avsnitt 6, 10 och 11.
3. Firebase, "Cloud Firestore locations" – https://firebase.google.com/docs/firestore/locations
4. Firebase, "Set the lifespan of a message" – https://firebase.google.com/docs/cloud-messaging/customize-messages/setting-message-lifespan och Admin SDK-referensen `MessagingOptions` – https://firebase.google.com/docs/reference/admin/node/firebase-admin.messaging.messagingoptions
5. Firebase, "Cloud Functions locations" – https://firebase.google.com/docs/functions/locations

Källorna 3–5 är undersidor. Privacy-sidan och villkoren säger inte vilka regioner som går att välja, bara att vissa tjänster har platsval.
