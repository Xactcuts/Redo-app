# Plan: köp av Premium via Google Play Billing

Underlaget är kontrollerat 2026-12-17 mot repot, npm-paketet och Googles sidor. Arbetet görs på grenen `premium-billing`.

## Beslut (2026-12-17)
- **A. Produkten.** En prenumeration med produkt-id `redo_premium` och två baspaket: `monthly` (29 kr/mån) och `yearly` (249 kr/år). Provperioden på 7 dagar är ett erbjudande för nya kunder ("aldrig haft någon prenumeration") på båda baspaketen. Id:n går aldrig att ändra eller återanvända.
- **B. Utan nät.** Premium gäller högst 30 dagar efter senaste lyckade kontroll mot Google Play. Appen ska fungera i kris.
- **C. RevenueCat.** Den här planen ersätter RevenueCat, eftersom RevenueCat skickar köpdata till en tredje parts server. `REDO_PLAN.md` fas 2 uppdateras i steg 4.
- **D. När appen ansluter.** Appen kontaktar Google Play bara när användaren öppnar Nivåer, trycker på Återställ köp eller redan har sparat Premium. Play Billing skickar tekniska loggar till Google (`datatransport`), och så slipper gratisanvändare det. Nackdel: den som installerar om appen eller rensar sina data måste själv öppna Nivåer eller trycka på Återställ köp.
- **E. Påbörjade köp.** När användaren trycker på köpknappen sparas bara att ett köp är påbörjat och när (`premium:started`), inga köpuppgifter. Appen ansluter då vid start och återkomst tills köpet är bekräftat eller avbrutet, längst 3 dagar. Sedan tas markeringen bort. Anledning: Google återbetalar ett köp som inte bekräftas inom 3 dagar. Två följder: ett tomt svar från Google Play tar inte bort markeringen, eftersom köpet kan vara på väg, och om bekräftelsen av ett köp misslyckas sätts samma markering, så att nästa start försöker igen.
- **F. Högst en kontroll per dygn.** När Premium är sparat kontrolleras köpet mot Google Play högst en gång per dygn vid start eller återkomst. Det räknas från senaste lyckade kontroll. Nivåer, Återställ köp och köp kontrollerar alltid, och ett påbörjat köp går före gränsen.
- **G. Betalningen väntar.** Texten ber användaren öppna Nivåer igen när betalningen är klar, eftersom en betalning kan godkännas efter de 3 dagarna i beslut E.

## 1. Bibliotek
- **Play Billing 7 räcker inte längre.** Sista dagen för nya appar och uppdateringar var 2026-08-31 (med förlängning 2026-11-01). Version 8 eller 9 behövs.
- **Val: `react-native-iap` 17.6.2 med `react-native-nitro-modules` 0.37.2**, låsta till exakt version. Paketet använder Billing 9.1.0, som får användas för nya versioner till 2028-08-31. Det kräver RN 0.79+ och fungerar utan Expo.
- Det fanns ingen bekräftelse på just RN 0.88. Därför är steg 1 ett provbygge.
- Nackdel: paketet drar in Nitro, delar av Compose och Play Integrity. Vi mäter hur mycket appen växer.
- **Reserv om bygget krånglar:** en liten egen Kotlin-modul direkt mot Billing 9, som våra andra egna moduler.

## 2. Behörigheten (`EntitlementContext`)
- Ny `src/billing/store.ts` är enda filen som importerar biblioteket. Ny `src/billing/premium.ts` har reglerna, utan React. `tiers.ts` behåller nivåer och spärrar.
- Ordning: vald testnivå (bara när den är tillåten), sedan aktivt köp = `premium`, annars `free`. `TierSource` får värdet `play`.
- Köpen läses när Nivåer öppnas, vid "Återställ köp" och efter ett köp. Vid start och när appen kommer tillbaka från bakgrunden läses de **bara om Premium redan är sparat eller ett köp är påbörjat** (beslut D–F). Biblioteket laddas först då, och anslutningen stängs när den inte används.
- Premium ges bara för produkt-id `redo_premium` med status `purchased`, oavsett baspaket. `pending` ger "Betalningen väntar", inte Premium. Pausade och spärrade köp ger inte Premium.
- **Uppsagd** prenumeration gäller perioden ut, och Googles betalningsfrist ger fortfarande Premium. **Utgången** ska saknas i svaret, och då blir nivån Gratis. Sparade planer raderas aldrig.
- **Offline:** bara `{ productId, checkedAt }` sparas, under `premium:device`, och bara när köpet är aktivt. Ett lyckat tomt svar tar bort det och ger Gratis direkt. Ett fel behåller sparat läge i högst 30 dagar. Ligger tiden mer än ett dygn framåt (klockan är omställd) krävs en ny kontroll.
- Telefonen får inget slutdatum från Google Play, så appen visar inget datum utan länkar dit.
- `premium:` läggs i `LOCAL_PREFIXES`. Efter "Rensa data" hämtas köpet igen via Nivåer eller Återställ köp. Detsamma gäller den som förlorat Premium för att betalningen misslyckats och sedan ordnat den.
- **Acknowledge:** `finishTransaction` med `isConsumable: false` direkt efter köpet, annars återbetalar Google inom 3 dagar. Varje kontroll bekräftar även köp som inte är bekräftade (se beslut E). Misslyckas det behålls Premium och appen försöker igen.

## 3. Köpknappar
- **Nivåer (`UpgradeScreen`):** rutan "Köp kommer snart" ersätts av Månad (`monthly`) och År (`yearly`). Priset kommer alltid från Google Play, aldrig från koden.
- Provperioden visas bara om Google Play erbjuder den. Intill knappen står längd, pris efteråt, automatisk förnyelse och hur man säger upp.
- Under knapparna: **Återställ köp**, Hantera prenumeration (Google Play), villkor och integritetspolicy. Återställ svarar alltid tydligt: hittat, inget hittat eller ingen kontakt.
- Den som har Premium ser ingen köpknapp. Byte mellan månad och år görs under Hantera prenumeration om Google Play erbjuder det. Ett byte inne i appen kan komma senare.
- **`UpgradePrompt`:** behåller "Se Premium", som leder till Nivåer, och får "Återställ köp". Inget köp startar där. `ALWAYS_FREE` ändras inte.
- **Hantera prenumeration** visas bara när nivån kommer från ett köp (beslut 2026-12-17), både i Nivåer och i Inställningar.
- **Inställningar → Nivå:** Hantera prenumeration läggs till, och "och Företag" tas bort ur undertexten.
- Saknas Google Play, eller på iPhone, visas en förklaring i stället för knappar.

## 4. `ALLOW_TIER_OVERRIDE`
- Ska fortsatt vara `false`, och köp testas med `false`. Ett nytt test stoppar om värdet är `true`.
- I utvecklarbygget går vald testnivå före köpet. "Ingen vald" visar det riktiga köpet.

## 5. Manifest, integritet och vad som lämnar telefonen
- `com.android.vending.BILLING` följer med biblioteket och skrivs inte i vårt eget manifest. Det sammanslagna manifestet kontrolleras igen, särskilt att `WAKE_LOCK` inte har kommit tillbaka.
- **Play Billing skickar tekniska loggar till Google** (telefonmodell, Android-version, appversion, språk, land, nätverkstyp, operatör och resultat av anropen). Det ska stå i policyn, och "ingen analys" behöver ett förbehåll.
- Datasäkerhet, förslag: Diagnostik samlas in och delas, syfte Analys, krypterad, troligen valfri. Betalningsuppgifter: nej. Köphistorik: troligen nej, men fråga Play-supporten.
- REDO skickar inget till en egen server. Google Play hanterar konto, betalning och köpstatus. Bibliotekets tjänst för köpkontroll (IAPKit) används inte.
- **Xactcuts AB ser ändå ordrar i Play Console.** Det måste stå i policyn, som i dag säger att inget når oss.
- `privacyPolicy.ts`: nytt avsnitt "Om du köper Premium", justerade "Det du sparar …" och "Dina rättigheter", och höjd `PRIVACY_VERSION`. Rättslig grund och lagringstid för ordrar märks `// KONTROLLERA: jurist`.
- Även `DATASKYDD.md`, policyns webbsida och Datasäkerhet i Play Console uppdateras.

## 6. Tester
- `jest.setup.js` får en mock för `react-native-iap` med styrbara köp, priser och fel. Nitro laddas aldrig i Jest.
- Nya `Premium.test.tsx` (reglerna och nivån, steg 2) och `Billing.test.tsx` (köpknapparna, steg 3): ingen anslutning för gratisanvändare, aktivt, väntande, pausat, utgånget och okänt köp, offline dag 29 och 31, tomt svar, acknowledge och nytt försök, avbrutet köp, återställning, pris från butiken, båda baspaketen och med eller utan provperiod.
- Krisskärmarna ska vara öppna även när butiken kraschar eller aldrig svarar.
- Uppdateras: `App.test.tsx` (väntar sig "Köp kommer snart"), `Tiers`, `Feedback` (policyversionen) och `Privacy`. Sedan tsc, eslint och hela `npm test`.

## 7. Version och internt test
- `versionCode 2` och `APP_BUILD = 2` höjs samtidigt (testet jämför dem). `versionName` höjs till 1.1 (beslut 2026-12-17). Varje ny uppladdning kräver nästa nummer.
- Ordning: ladda upp bygge 2 till internt test, skapa och aktivera prenumerationen och baspaketen, lägg till testkonton som **både** interna testare och licenstestare, och installera via testlänken.
- För licenstestare är provperioden 3 minuter, en månad 5 minuter och ett år 30 minuter, med högst sex förnyelser. Obekräftade köp återbetalas efter några minuter.
- Prova: godkänt, nekat och långsamt testkort, uppsägning, utgång, flygplansläge, ominstallation följd av Återställ köp, och att appen stängs mitt i köpet. Prova även ett konto som inte är licenstestare.

## 8. Risker och Play Console
- **Klart först (ägaren):** betalningsprofil kopplad till utvecklarkontot samt uppgifter om bank, skatt och moms. Därefter bygge 2, prenumerationen `redo_premium`, baspaketen och sist erbjudandena.
- **Utan server** kan en manipulerad telefon låsa upp Premium, och en återbetalning märks först vid nästa kontroll. Google rekommenderar server. Förslaget är att acceptera risken, eftersom inget känsligt låses upp.
- **Jurist:** köpvillkor, ångerrätt och köp gjorda av barn. Villkoren behöver en webbsida. Tills den finns visas ingen länk till villkor (`TERMS_URL` i `src/billing/premium.ts`).
- iOS får paketet i bygget men inga köp än. Det måste provas i Xcode senare.

## Arbetsordning
1. Gren `premium-billing`, installation och provbygge. Stanna och rapportera.
2. Reglerna och `EntitlementContext` med tester.
3. Köpknappar, Återställ köp och Inställningar.
4. Policy, manifest, dokumentation (även `REDO_PLAN.md` fas 2) och version 2.
5. Hela testsviten och ett signerat bygge. Ägaren laddar upp, och köpen provas på telefon.
