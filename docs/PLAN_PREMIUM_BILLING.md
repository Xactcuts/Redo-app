# Plan: köp av Premium via Google Play Billing

Underlaget är kontrollerat 2026-12-17 mot repot, npm-paketet och Googles sidor. Arbetet görs på grenen `premium-billing`.

## Beslut (2026-12-17)
- **A. Produkten.** En prenumeration med produkt-id `redo_premium` och två baspaket: `monthly` (29 kr/mån) och `yearly` (249 kr/år). Provperioden på 7 dagar är ett erbjudande för nya kunder ("aldrig haft någon prenumeration") på båda baspaketen. Id:n går aldrig att ändra eller återanvända.
- **B. Utan nät.** Premium gäller högst 30 dagar efter senaste lyckade kontroll mot Google Play. Appen ska fungera i kris.
- **C. RevenueCat.** Den här planen ersätter RevenueCat, eftersom RevenueCat skickar köpdata till en tredje parts server. `REDO_PLAN.md` fas 2 uppdateras i steg 4.

## 1. Bibliotek
- **Play Billing 7 räcker inte längre.** Sista dagen för nya appar och uppdateringar var 2026-08-31 (med förlängning 2026-11-01). Version 8 eller 9 behövs.
- **Val: `react-native-iap` 17.6.2 med `react-native-nitro-modules` 0.37.2**, låsta till exakt version. Paketet använder Billing 9.1.0, som får användas för nya versioner till 2028-08-31. Det kräver RN 0.79+ och fungerar utan Expo.
- Det fanns ingen bekräftelse på just RN 0.88. Därför är steg 1 ett provbygge.
- Nackdel: paketet drar in Nitro, delar av Compose och Play Integrity. Vi mäter hur mycket appen växer.
- **Reserv om bygget krånglar:** en liten egen Kotlin-modul direkt mot Billing 9, som våra andra egna moduler.

## 2. Behörigheten (`EntitlementContext`)
- Ny `src/billing/store.ts` är enda filen som importerar biblioteket. Ny `src/billing/premium.ts` har reglerna, utan React. `tiers.ts` behåller nivåer och spärrar.
- Ordning: vald testnivå (bara när den är tillåten), sedan aktivt köp = `premium`, annars `free`. `TierSource` får värdet `play`.
- Köpen läses vid start, när appen kommer tillbaka från bakgrunden, efter köp och vid "Återställ köp".
- Premium ges bara för produkt-id `redo_premium` med status `purchased`, oavsett baspaket. `pending` ger "Betalningen väntar", inte Premium. Pausade och spärrade köp ger inte Premium.
- **Uppsagd** prenumeration gäller perioden ut, och Googles betalningsfrist ger fortfarande Premium. **Utgången** ska saknas i svaret, och då blir nivån Gratis. Sparade planer raderas aldrig.
- **Offline:** bara `{ active, productId, checkedAt }` sparas, under `premium:device`. Ett lyckat tomt svar ger Gratis direkt. Ett fel behåller sparat läge i högst 30 dagar. Om klockan ställts bakåt görs en ny kontroll.
- Telefonen får inget slutdatum från Google Play, så appen visar inget datum utan länkar dit.
- `premium:` läggs i `LOCAL_PREFIXES`. Efter "Rensa data" läses köpet från Google Play igen.
- **Acknowledge:** `finishTransaction` med `isConsumable: false` direkt efter köpet, annars återbetalar Google inom 3 dagar. Varje kontroll tar även gamla obekräftade köp. Misslyckas det behålls Premium och appen försöker igen.

## 3. Köpknappar
- **Nivåer (`UpgradeScreen`):** rutan "Köp kommer snart" ersätts av Månad (`monthly`) och År (`yearly`). Priset kommer alltid från Google Play, aldrig från koden.
- Provperioden visas bara om Google Play erbjuder den. Intill knappen står längd, pris efteråt, automatisk förnyelse och hur man säger upp.
- Under knapparna: **Återställ köp**, Hantera prenumeration (Google Play), villkor och integritetspolicy. Återställ svarar alltid tydligt: hittat, inget hittat eller ingen kontakt.
- Den som har Premium ser ingen köpknapp. Byte mellan månad och år görs under Hantera prenumeration om Google Play erbjuder det. Ett byte inne i appen kan komma senare.
- **`UpgradePrompt`:** behåller "Se Premium", som leder till Nivåer, och får "Återställ köp". Inget köp startar där. `ALWAYS_FREE` ändras inte.
- **Inställningar → Nivå:** Hantera prenumeration läggs till, och "och Företag" tas bort ur undertexten.
- Saknas Google Play, eller på iPhone, visas en förklaring i stället för knappar.

## 4. `ALLOW_TIER_OVERRIDE`
- Ska fortsatt vara `false`, och köp testas med `false`. Ett nytt test stoppar om värdet är `true`.
- I utvecklarbygget går vald testnivå före köpet. "Ingen vald" visar det riktiga köpet.

## 5. Manifest, integritet och vad som lämnar telefonen
- `com.android.vending.BILLING` följer med biblioteket, men skrivs även i vårt manifest. Det sammanslagna manifestet kontrolleras igen, särskilt att `WAKE_LOCK` inte har kommit tillbaka.
- REDO skickar inget till en egen server. Google Play hanterar konto, betalning och köpstatus. Bibliotekets tjänst för köpkontroll (IAPKit) används inte.
- **Xactcuts AB ser ändå ordrar i Play Console.** Det måste stå i policyn, som i dag säger att inget når oss.
- `privacyPolicy.ts`: nytt avsnitt "Om du köper Premium", justerade "Det du sparar …" och "Dina rättigheter", och höjd `PRIVACY_VERSION`. Rättslig grund och lagringstid för ordrar märks `// KONTROLLERA: jurist`.
- Även `DATASKYDD.md`, policyns webbsida och Datasäkerhet i Play Console uppdateras. Tolkningen är att "Köphistorik" inte behöver deklareras, men kontrollera i formuläret.

## 6. Tester
- `jest.setup.js` får en mock för `react-native-iap` med styrbara köp, priser och fel. Nitro laddas aldrig i Jest.
- Nya `Premium.test.ts` och `Billing.test.tsx`: aktivt, väntande, pausat, utgånget och okänt köp, offline dag 29 och 31, tomt svar, acknowledge och nytt försök, avbrutet köp, återställning, pris från butiken, båda baspaketen och med eller utan provperiod.
- Krisskärmarna ska vara öppna även när butiken kraschar eller aldrig svarar.
- Uppdateras: `App.test.tsx` (väntar sig "Köp kommer snart"), `Tiers`, `Feedback` (policyversionen) och `Privacy`. Sedan tsc, eslint och hela `npm test`.

## 7. Version och internt test
- `versionCode 2` och `APP_BUILD = 2` höjs samtidigt (testet jämför dem). `versionName` förblir 1.0. Varje ny uppladdning kräver nästa nummer.
- Ordning: ladda upp bygge 2 till internt test, skapa och aktivera prenumerationen och baspaketen, lägg till testkonton som **både** interna testare och licenstestare, och installera via testlänken.
- För licenstestare är provperioden 3 minuter, en månad 5 minuter och ett år 30 minuter, med högst sex förnyelser. Obekräftade köp återbetalas efter några minuter.
- Prova: godkänt, nekat och långsamt testkort, uppsägning, utgång, flygplansläge, ominstallation följd av Återställ köp, och att appen stängs mitt i köpet. Prova även ett konto som inte är licenstestare.

## 8. Risker och Play Console
- **Klart först (ägaren):** betalningsprofil kopplad till utvecklarkontot samt uppgifter om bank, skatt och moms. Därefter bygge 2, prenumerationen `redo_premium`, baspaketen och sist erbjudandena.
- **Utan server** kan en manipulerad telefon låsa upp Premium, och en återbetalning märks först vid nästa kontroll. Google rekommenderar server. Förslaget är att acceptera risken, eftersom inget känsligt låses upp.
- **Jurist:** köpvillkor, ångerrätt och köp gjorda av barn. Villkoren behöver en webbsida.
- iOS får paketet i bygget men inga köp än. Det måste provas i Xcode senare.

## Arbetsordning
1. Gren `premium-billing`, installation och provbygge. Stanna och rapportera.
2. Reglerna och `EntitlementContext` med tester.
3. Köpknappar, Återställ köp och Inställningar.
4. Policy, manifest, dokumentation (även `REDO_PLAN.md` fas 2) och version 2.
5. Hela testsviten och ett signerat bygge. Ägaren laddar upp, och köpen provas på telefon.
