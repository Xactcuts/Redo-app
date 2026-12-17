# REDO – checklista före publicering

Allt här ska vara klart innan appen laddas upp till Google Play (och App Store). Bocka av en punkt i taget och skriv datum och vem som gjorde det. Bakgrunden står i `CLAUDE.md` (Nästa steg) och `DATASKYDD.md`.

## Översikt – kvar före publicering (2026-12-13)

Alla punkter nedan som inte är avbockade, sorterade efter vem som gör dem. Detaljerna står under rubriken inom parentes. Bocka av i avsnittet där punkten står, inte här.

> **Beslut 2026-12-16: första versionen har inga konton och sparar allt bara på telefonen.** Firebase kommer senare. Inloggningen är dold i alla byggen (`ACCOUNTS_ENABLED = false` i `src/auth/accounts.ts`). Punkterna om Firebase (5) gäller därför inte första versionen. **Integritetspolicyn måste skrivas om** för en app utan konton innan publicering (3), och datasäkerheten i Play Console blir enklare (7). Kontrollera före varje publicering att `ACCOUNTS_ENABLED` fortfarande är `false` så länge Firebase inte är inkopplat.

**Ägaren (Xactcuts AB)**
- ~~Bestäm om larmdemon ska följa med (1. Testbygget stängs av)~~ Beslut 2026-12-16: nej, borttagen från `main` (grenen `enterprise-larm`).
- Gör en konsekvensbedömning (DPIA) (3. Integritetspolicy och dataskydd)
- Skicka ett provmejl till kontakt@getredo.app och bestäm vem som svarar och raderar (4. Kontakt, 7. Google Play)
- ~~Firebase-konsolen: skapa projektet i `eur3`, publicera `firestore.rules` och aktivera e-postinloggning (5. Firebase)~~ Väntar till efter första versionen (beslut 2026-12-16).
- Play Console: Play App Signing, hälsodeklarationen, datasäkerheten, motiveringen av behörigheter, länk till policyn, åldersgräns och målgrupp, butikstext, skärmbilder och ikon (7. Google Play)
- Prova app-release.aab i intern testning (7. Google Play)
- Köp av Premium: betalningsprofil, prenumerationen `redo_premium` i Play Console och testköp på telefon (10. Köp av Premium)
- Varumärket hos PRV och EUIPO (8. Varumärke och iOS)
- Kontrollera i webbläsaren öppettiderna för Minds tre linjer (Självmordslinjen 90101, Äldrelinjen 020-22 22 33, Föräldralinjen 020-85 20 00) och Giftinformationscentralen 010-456 67 00, och att länken till Jourhavande präst fungerar (6. KONTROLLERA och GRANSKA)
- Stäm av alla öppettider i stödlinjerna mot linjernas webbplatser strax före release (6. KONTROLLERA och GRANSKA)

**Granskare utanför**
- Jurist eller dataskyddsombud: integritetspolicyn och `DATASKYDD.md` (3. Integritetspolicy och dataskydd, CLAUDE.md Nästa steg 42), och köpvillkoren (10. Köp av Premium)
- Läkare eller sjuksköterska: första hjälpen, HLR och `medicalCare.ts` (6. KONTROLLERA och GRANSKA, Nästa steg 3, 19, 58)
- Läkare: texterna i modul 51 Fästingar och TBE (händelsen `tick` i `naturalHazards.ts` och påminnelsen `ticks` i `reminders.ts`) före release, på samma sätt som för #45 (6. KONTROLLERA och GRANSKA)
- Klinisk kompetens: psykisk ohälsa, Hjälp någon annan, Oro för omvärlden, barn och våld i nära relationer (6, Nästa steg 3, 20, 24, 28, 36, 45–47)
- Myndigheter och organisationer: tabellen i avsnitt 6 och punkterna märkta GRANSKA i CLAUDE.md, Nästa steg (8, 10–12, 22, 25, 27, 29–31, 37, 39, 40, 53, 55–60)

**Claude Code**
- ~~Fyll i `firebaseConfig.js` lokalt när projektet finns (5. Firebase)~~ Väntar till efter första versionen (beslut 2026-12-16).
- ~~Skriv om integritetspolicyn för en app utan konton (3. Integritetspolicy och dataskydd)~~ Klart 2026-12-16 (`PRIVACY_VERSION = '2026-12-16'`).
- Ta reda på villkor och serverplats för Overpass, OpenFreeMap och Mapzen/AWS, och hur länge Google sparar säkerhetskopior. Fyll i policyn, kontrollera att inga hakparenteser är kvar och höj `PRIVACY_VERSION` (3. Integritetspolicy och dataskydd)
- ~~Kontrollera alla stödlinjenummer mot 1177~~ Klart 2026-12-13: alla nummer stämmer, Jourhavande medmänniska och BRIS öppettider rättade. Ägaren kontrollerar i webbläsare: Säkerhetspolisen 010-568 70 00, Giftinformation 010-456 67 00 och 113 13 (gick inte att kontrollera automatiskt).
- Kontrollera med grep att inget KONTROLLERA eller GRANSKA är kvar, eller att det som är kvar är daterat (6. KONTROLLERA och GRANSKA)
- Utkast till texterna i Play Console (datasäkerhet, behörigheter, butikstext) för ägaren att gå igenom (7. Google Play)

**Kräver Mac och Xcode**
- Bygg iOS i Xcode, kontrollera appikon och startskärm, och konfigurera Fjällkartan för iOS (8. Varumärke och iOS)
- Sätt iOS bundle-id till `app.getredo` (8. Varumärke och iOS)
- Prova sms till flera mottagare på en riktig iPhone (8. Varumärke och iOS)

**Allra sist, i den här ordningen**
1. Kontrollera att `ALLOW_TIER_OVERRIDE = false` i `src/access/testBuild.ts` (1. Testbygget stängs av, satt 2026-12-15) och att `ACCOUNTS_ENABLED = false` i `src/auth/accounts.ts` (så länge Firebase inte är inkopplat)
2. Höj versionsnumret i `src/appVersion.ts` och `build.gradle` (2. Version)
3. Kör `npx tsc --noEmit`, `npx eslint .` och `npm test` (9. Sista kontrollen)
4. Klicka igenom releasebygget på en riktig telefon i ljust och mörkt tema, och kontrollera att Testa nivåer, Demoposition och "utvecklingsversion" inte syns (1. Testbygget stängs av, 9. Sista kontrollen)
5. Bygg `app-release.aab` med `gradlew bundleRelease` (7. Google Play)

## 1. Testbygget stängs av

- [x] Sätt `ALLOW_TIER_OVERRIDE = false` i `src/access/testBuild.ts`. Annars kan alla låsa upp alla nivåer. **Klart 2026-12-15** – kontrollera före varje publicering att den fortfarande är `false`.
  - Då försvinner också Testa nivåer och Demoposition i Inställningar, och versionsraden visar bara versionen, utan "· utvecklingsversion" (`canOverrideTier()`, testat i `__tests__/SettingsVersion.test.tsx`).
- [x] Bygg release (`cd android && gradlew assembleRelease`) och kontrollera i Inställningar att Testa nivåer, Demoposition och "utvecklingsversion" inte syns. **Klart 2026-12-16, provat på telefon.**
- [x] Larmmodulen (DEMO): ta ställning till om den ska finnas med i den publicerade appen. **Beslut 2026-12-16: nej** – larmet blir ett separat erbjudande till företag. Skärmarna, den dolda vägen, `src/alarm`, Kotlin-modulen och behörigheterna `USE_FULL_SCREEN_INTENT`, `ACCESS_NOTIFICATION_POLICY` och `WAKE_LOCK` är borttagna från `main`, och koden finns på grenen `enterprise-larm`. Nivån Företag visas inte på skärmen Nivåer (`SHOW_ENTERPRISE_TIER = false`).
- [x] Efter nästa release-bygge: kontrollera i det sammanslagna manifestet (`android/app/build/intermediates/merged_manifests/release/`) att `USE_FULL_SCREEN_INTENT`, `ACCESS_NOTIFICATION_POLICY` och `WAKE_LOCK` inte har kommit tillbaka från något bibliotek. **Klart 2026-12-16:** de tre behörigheterna saknas. Kvar finns `INTERNET`, platsbehörigheterna, `VIBRATE`, `POST_NOTIFICATIONS` och `RECEIVE_BOOT_COMPLETED`, samt `ACCESS_NETWORK_STATE` och `ACCESS_WIFI_STATE` från bibliotek.
  - [x] Samma kontroll efter att köpbiblioteket lades till. **Klart 2026-12-17** (gren `premium-billing`): den enda nya behörigheten jämfört med `main` är `com.android.vending.BILLING`, och de tre ovan saknas fortfarande. Debug-bygget har dessutom `SYSTEM_ALERT_WINDOW` och `ACCESS_LOCAL_NETWORK` från React Natives utvecklarläge. De finns inte i release. Biblioteket lägger också till Googles köprutor, tjänsterna för de tekniska loggarna (`datatransport`) och två `queries`, men de är inga behörigheter.

## 2. Version

Nu: **1.1 (2)**, höjd 2026-12-17 för köp av Premium och inte uppladdad än. Nästa uppladdning till Google Play är alltså `versionCode` 2. Först uppladdningen efter den kräver `versionCode` 3. Gör punkterna igen inför varje uppladdning därefter.

- [x] Höj `APP_VERSION` och `APP_BUILD` i `src/appVersion.ts`.
- [x] Höj `versionName` och `versionCode` i `android/app/build.gradle` till samma värden. `versionCode` måste öka för varje uppladdning till Google Play. Testet i `__tests__/Feedback.test.tsx` kontrollerar att de två ställena stämmer.

## 3. Integritetspolicy och dataskydd

- [x] **Skriv om policyn för första versionen utan konton** (beslut 2026-12-16). Klart 2026-12-16, läst av ägaren i appen, `PRIVACY_VERSION` höjd till `2026-12-16`. Kontoavsnitten ligger ordagrant i `ACCOUNT_SECTIONS` (visas inte) och ska tillbaka när Firebase kopplas in.
- [ ] Rättslig grund för mejlen i Tipsa oss: fyll i `[Ange rättslig grund]` – `// KONTROLLERA: jurist` i `src/data/privacyPolicy.ts`.
- [x] Avsnittet "Om du köper Premium", med förbehåll i "Det du sparar finns på din telefon" och "Dina rättigheter". Skrivet 2026-12-17, `PRIVACY_VERSION` höjd till `2026-12-17`.
  - [ ] Ägaren läser den nya texten i appen.
  - [ ] `[Ange vilka uppgifter som syns där.]`: öppna en testorder i Play Console och skriv vilka uppgifter om köparen och köpet som syns.
  - [ ] `[Ange rättslig grund]` och `[Ange lagringstid]` för ordrarna – `// KONTROLLERA: jurist`. Fråga också om en order kan raderas på begäran eller måste sparas.
  - [ ] Uppdatera policyns webbsida med samma text.

- [ ] Fyll i alla `[hakparenteser]` i `src/data/privacyPolicy.ts` (delvis klart 2026-12-11, de som står kvar är märkta `// KONTROLLERA`):
  - [x] `CONTROLLER`: Xactcuts AB, org.nr, kontakt@getredo.app och postadress. Ifyllt 2026-12-11.
  - [x] Konton som inte har använts på 24 månader: påminnelse först, ingen automatisk radering. Ifyllt 2026-12-11.
  - [ ] Säkerhetskopior `[ange tid, t.ex. 30 dagar]` – `// KONTROLLERA` i Google Cloud-villkoren hur länge raderad Firestore-data finns kvar (Nästa steg 42).
  - [x] Firestore-regionen: `eur3`, Googles europeiska multiregion med datacenter inom EU. Ifyllt 2026-12-11.
  - [x] Överföring till USA: inloggningen via Firebase Authentication behandlas i USA med stöd av EU–U.S. Data Privacy Framework och EU-kommissionens standardavtalsklausuler. Ifyllt 2026-12-11.
  - [ ] `[Kontrollera …]` om villkor och var servrarna finns – `// KONTROLLERA` för Overpass (hjärtstartarkartan) och för OpenFreeMap och Mapzen Terrain Tiles på AWS (Fjällkartan).
  - [ ] Kontrollera med `grep -n "\[" src/data/privacyPolicy.ts` att inga hakparenteser finns kvar i texterna.
- [ ] Höj `PRIVACY_VERSION` när policyn är helt ifylld, så att användarna samtycker till den slutliga texten. Höjd till `2026-12-11c` för det som fylldes i 2026-12-11 och till `2026-12-13` för drönarrapportens karta och kartbild – höj igen när alla `// KONTROLLERA` i filen är klara. Nu `2026-12-17`.
- [ ] Låt en jurist eller ett dataskyddsombud granska policyn.
- [ ] Gör en konsekvensbedömning (DPIA), eftersom appen hanterar hälsodata. Utgå från `DATASKYDD.md`.
- [ ] Gå igenom `DATASKYDD.md` igen (Nästa steg 42).

## 4. Kontakt

- [ ] Skicka ett provmejl med knappen **Saknar du något? Tipsa oss** och kontrollera att det kommer fram till **kontakt@getredo.app**.
- [ ] Kontrollera att någon läser och svarar på adressen, och att mejlen raderas när ärendet är klart (det står i integritetspolicyn).

## 5. Firebase

**Gäller inte första versionen** (beslut 2026-12-16: allt sparas lokalt, Firebase kommer senare). Gör punkterna nedan innan `ACCOUNTS_ENABLED` slås på.

- [ ] Skapa Firebase-projektet, välj Firestore-regionen `eur3` och fyll i `firebaseConfig.js` (Nästa steg 1).
- [ ] Publicera `firestore.rules` och aktivera e-post- och lösenordsinloggning.
- [x] Lägg `firebaseConfig.js` i `.gitignore` (grundprincip 5 i `REDO_PLAN.md`). Klart 2026-12-13: borttagen ur git (`git rm --cached`), ignorerad, och `firebaseConfig.example.js` finns att kopiera från.

## 6. Allt som är märkt `// KONTROLLERA` och `// GRANSKA`

`// KONTROLLERA` är adresser och nummer som ska provas i en webbläsare eller telefon. `// GRANSKA` är texter som en sakkunnig ska läsa. Inget av det får vara kvar ogranskat vid publicering. Ta bort märkningen (eller skriv datum och vem) när punkten är klar.

| Fil | Märkningar | Granskas av / kontrolleras |
|---|---|---|
| `src/billing/premium.ts` | KONTROLLERA | Jurist – köpvillkoren behöver en webbsida (`TERMS_URL`, avsnitt 10). |
| `src/data/firstAid.ts` | GRANSKA | Läkare eller sjuksköterska – de elva guiderna i Kroppen (Nästa steg 19). Även HLR i `cpr.ts`. |
| `src/data/helpSomeone.ts` | GRANSKA ×2 | Klinisk kompetens (suicidprevention) och Röda Korset (psykologisk första hjälp) (20, 46). |
| `src/data/conditions.ts` | GRANSKA ×4 | Klinisk kompetens – Utmattning, Sorg och förlust, Efter en svår händelse (36, 47). |
| `src/data/worldWorry.ts` | GRANSKA | Psykolog eller sjuksköterska (28). |
| `src/data/childSupportGuides.ts` | GRANSKA | Barnpsykolog eller kurator, t.ex. BRIS eller Rädda Barnen (24). |
| `src/data/domesticViolence.ts` | GRANSKA | Kvinnofridslinjen/NCK eller en kvinnojour (45). |
| `src/data/homeFire.ts` | GRANSKA | MCF eller Brandskyddsföreningen (29). |
| `src/data/naturalHazards.ts` | GRANSKA | Räddningstjänsten (22). Läkare: Fästingar och TBE (modul 51). |
| `src/data/winterCar.ts` | GRANSKA | Motorkunnig (elbil) och räddningstjänsten (kolmonoxid) (10, 25). |
| `src/data/iceSafety.ts` | GRANSKA | Svenska Livräddningssällskapet (37). |
| `src/data/lost.ts` | GRANSKA | Polisen, fjällräddningen eller Missing People Sweden (39). |
| `src/data/rightOfAccess.ts` | GRANSKA | Naturvårdsverket, inför varje säsong (38). |
| `src/data/scams.ts` | GRANSKA | Polisen eller en bank (40). |
| `src/data/sourceCriticism.ts` | GRANSKA | Myndigheten för psykologiskt försvar (31). |
| `src/data/totalDefence.ts` | GRANSKA | Plikt- och prövningsverket och MCF (31). |
| `src/data/vma.ts` | GRANSKA | MCF:s sida om VMA och provlarmsdatum (30). |
| `src/utils/warningSignal.ts` | GRANSKA | Tonhöjden (520 Hz är ett eget val) – byt till MCF:s ljudfiler om licensen tillåter (30). |
| `src/data/situation.ts` | GRANSKA | Öppna varje länk (27). |
| `src/data/volunteering.ts` | GRANSKA ×7 | Öppna varje länk, särskilt SRD, FPF, Försvarsutbildarna och Fjällräddningen (27). Inga logotyper utan tillstånd. |
| `src/data/waterCrisis.ts` | GRANSKA | 113 13 och rådet om 3–5 liter mot Krisinformation.se, och varje `kallaUrl` i `src/data/vattenplatser.json` (51). |
| `src/data/droneReport.ts` | KONTROLLERA ×2, GRANSKA ×6 | Polisen och Försvarsmakten. Kontrollera `LFV_DRONE_MAP_URL` och `POLICE_TIP_URL` (53). |
| `src/data/seaReport.ts` | KONTROLLERA, GRANSKA ×3 | Kustbevakningen. Fråga Försvarsmakten om Marinen (55). |
| `src/data/recruitment.ts` | KONTROLLERA ×2, GRANSKA ×8 | Säkerhetspolisen. Kontrollera `SAPO_TIP_URL` (svensk version) och `SAPO_BROCHURE_URL` (56). |
| `src/data/waterHygiene.ts` | GRANSKA | Livsmedelsverket eller kommunens VA-ansvariga (57). |
| `src/data/medicalCare.ts` | GRANSKA | Läkare, sjuksköterska eller farmaceut, och kommunens beredskapssamordnare – särskilt husapoteket och andningsutrustningen (58). |
| `src/data/preparedness.ts` (`POWER_TOPICS`, stormkök) | GRANSKA | Räddningstjänsten – MCF skriver "helst utomhus", Lilla Krisinfo "bara utomhus" (59). |
| `src/data/shelter.ts` | GRANSKA | MCF. Kontrollera länken till kartportalen (`SHELTER_MAP_URL`) minst en gång om året (60). |

- [ ] Alla rader ovan är klara.
- [ ] Kör `grep -rn "KONTROLLERA\|GRANSKA" src` och kontrollera att inget är kvar (eller att det som är kvar är medvetet och daterat).
- [x] Kontrollera alla stödlinjenummer mot 1177 (`src/data/support.ts`, `domesticViolence.ts`, `PARENT_LINES`) – de ändras (Nästa steg 4, 26, 48). Klart 2026-12-13. Tre nummer återstår att kontrollera i webbläsare (se översikten).
- [ ] Kontrollera i webbläsaren öppettiderna för Minds tre linjer och Giftinformationscentralen (`// KONTROLLERA` i `src/data/support.ts` och `__tests__/Helplines.test.tsx`) – mind.se och giftinformation.se blockerar automatisk läsning. Lägg in `hours` och ta bort undantaget i testet. Kontrollera också att länken till Jourhavande präst (`svenskakyrkan.se/jourhavande-prast`) fungerar – sidan som lästes 2026-12-14 låg på `/jourhavandeprast`.
- [ ] Stäm av alla öppettider i stödlinjerna mot linjernas webbplatser strax före release (de ändras ofta och hämtades via sammanfattning 2026-12-14).
- [ ] Låt någon med klinisk kunskap granska texterna om psykisk ohälsa, och någon med medicinsk kunskap HLR och första hjälpen (Nästa steg 3).

## 7. Google Play

- [x] **Paketnamnet:** bytt från `com.mentalhealthapp` till `app.getredo` 2026-12-11 (`applicationId` och `namespace` i `android/app/build.gradle`, Kotlin-paketet i `android/app/src/main/java/app/getredo/`). **Det går aldrig att ändra efter första publiceringen.** Modulnamnet `MentalHealthApp` (`app.json`, `getMainComponentName`), står kvar med flit. Larmlänken heter `redo://alarm-demo` och User-Agent `REDO/1.0 (+https://getredo.app; kontakt@getredo.app)` (bytt 2026-12-11).
- [ ] Kontrollera att kontakt@getredo.app tar emot mejl – adressen står i User-Agent för Overpass och OpenFreeMap, som kan höra av sig vid problem.
  - [x] Bygg och prova på telefon efter bytet (kör `gradlew clean` först). Appen installeras som en ny app – avinstallera den gamla `com.mentalhealthapp`. Provad på telefon (Samsung S24 Ultra) 2026-12-11 och fungerade.
- [x] **Release-nyckeln:** skapa en egen nyckel (`keytool -genkeypair …`) och lägg nyckelfilen i `%USERPROFILE%\redo-nycklar` (utanför repot). Skapad 2026-12-11.
  - [x] `signingConfigs.release` i `android/app/build.gradle` är inkopplad 2026-12-11. Release-bygget stoppar med ett felmeddelande om någon egenskap saknas och faller aldrig tillbaka på debug-nyckeln.
  - [x] Lägg de fyra egenskaperna i `~/.gradle/gradle.properties` (alltså `%USERPROFILE%\.gradle\gradle.properties`, **inte** `android/gradle.properties` i repot): `REDO_UPLOAD_STORE_FILE` (sökvägen till nyckelfilen), `REDO_UPLOAD_KEY_ALIAS`, `REDO_UPLOAD_STORE_PASSWORD` och `REDO_UPLOAD_KEY_PASSWORD`. Lösenorden skrivs aldrig i repot, i chatten eller i dokumentationen. Klart 2026-12-11.
  - [x] Kör `gradlew bundleRelease` (eller `assembleRelease`) och kontrollera att appen är signerad med uppladdningsnyckeln, inte med debug-nyckeln. En **.aab** kontrolleras med `keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab` (ägaren ska vara Xactcuts AB, inte `CN=Android Debug`). `apksigner verify --print-certs` fungerar bara för **APK**. Provat 2026-12-11.
  - [x] Nyckeln får **aldrig** committas. Kontrollera `.gitignore`: `*.keystore` (utom `debug.keystore`), `*.jks` och `keystore.properties` ignoreras (tillagt 2026-12-11). Kontrollera med `git status` att nyckeln inte syns. Kontrollerat 2026-12-11: ingen .jks i repot, bara `debug.keystore`.
  - [x] Lösenordet sparas i **Bitwarden**. Klart 2026-12-11.
  - [x] Nyckelfilen säkerhetskopieras på ett säkert ställe **utanför datorn** (USB-minne, 2026-12-11). **Tappas den kan appen inte uppdateras.**
  - [ ] Använd Play App Signing (Google håller appens signeringsnyckel, du laddar upp med en uppladdningsnyckel).
- [ ] **Hälsodeklarationen** (Appinnehåll → Hälsoappar): REDO har psykisk hälsa, humörlogg, substanslogg och första hjälpen. Ange att appen inte ställer diagnos och inte ersätter vård.
- [ ] **Datasäkerhet** (Appinnehåll → Datasäkerhet): i första versionen bara lokal data på telefonen (inga konton och ingen Firestore, beslut 2026-12-16), ungefärlig position till Overpass (hjärtstartare), kartområde till OpenFreeMap och AWS, och e-post när någon tipsar oss. Ingen reklam eller spårning, och ingen egen analys.
  - [ ] **Köp av Premium:** Googles köpbibliotek skickar tekniska loggar till Google. Förslag: Diagnostik samlas in och delas, syfte Analys, krypterad. Betalningsuppgifter: nej. Köphistorik: fråga Play-supporten (`docs/PLAN_PREMIUM_BILLING.md`, avsnitt 5).
  - [ ] **Öppen fråga för ägaren:** Kartorna (Fjällkartan, Vatten i kris, drönarrapportens flygväg) hämtar kartrutor från OpenFreeMap för området som visas. Avgör om det ska deklareras som ungefärlig plats som delas med tredje part.
- [ ] **Behörigheter:** motivera position, vibration och notiser. Fullskärmslarm (`USE_FULL_SCREEN_INTENT`) behövs inte – larmdemon följer inte med (beslut 2026-12-16).
  - `POST_NOTIFICATIONS` används nu också för säsongspåminnelserna (frågas först när en påminnelse slås på).
  - `RECEIVE_BOOT_COMPLETED`: lägger in säsongspåminnelserna igen efter omstart.
- [ ] Länk till integritetspolicyn (en webbsida), åldersgräns 13 år och målgrupp.
- [ ] Butikstext, skärmbilder och ikon (512 × 512) på svenska.
- [ ] Bygg en Android App Bundle (`gradlew bundleRelease`) och prova den i intern testning innan den publiceras.

## 8. Varumärke och iOS

- [ ] Kontrollera namnet REDO och sköldmärket hos PRV och EUIPO. Inga logotyper eller färger som kan förväxlas med Försvarsmakten eller MCF (Nästa steg 15).
- [ ] Bygg iOS i Xcode en gång och kontrollera appikonen och startskärmen. Konfigurera Fjällkartan för iOS (Nästa steg 15).
- [ ] iOS bundle-id: sätt `PRODUCT_BUNDLE_IDENTIFIER` till `app.getredo` (samma som Android) innan första publiceringen i App Store – det går inte att ändra efteråt.
- [ ] Prova sms till flera mottagare på en riktig iPhone (Jag är i säkerhet och Min trygga krets, Nästa steg 32 och 41).

## 9. Sista kontrollen

- [ ] `npx tsc --noEmit`, `npx eslint .` och `npm test` går igenom.
- [ ] Klicka igenom appen i releasebygget på en riktig telefon, i både ljust och mörkt tema.

## 10. Köp av Premium (Google Play Billing)

Detaljerna står i `docs/PLAN_PREMIUM_BILLING.md`, avsnitt 7 och 8. Gör punkterna i den här ordningen.

- [ ] Betalningsprofil kopplad till utvecklarkontot, och uppgifter om bank, skatt och moms.
- [ ] Ladda upp version 1.1 (2) till intern testning.
- [ ] Skapa prenumerationen `redo_premium` med baspaketen `monthly` (29 kr) och `yearly` (249 kr), och sist provperioden på 7 dagar för nya kunder. **Id:n går aldrig att ändra eller återanvända.**
- [ ] Lägg till testkonton som **både** interna testare och licenstestare.
- [ ] Prova på telefon: köp med godkänt, nekat och långsamt testkort, uppsägning, utgång, flygplansläge, ominstallation följd av Återställ köp, och att appen stängs mitt i köpet.
- [ ] Kontrollera att Hantera prenumeration syns i Nivåer och Inställningar efter köpet, men inte före.
- [ ] Jurist: köpvillkor, ångerrätt och köp gjorda av barn. Lägg villkoren på en webbsida och fyll i `TERMS_URL`.
