# REDO – plan för nivåer och nytt innehåll

> Till Claude Code: läs `CLAUDE.md` först och följ alla regler där. Det gäller färger enbart i `src/theme.ts`, stilar med `makeStyles`/`useStyles`, lokala prefix i `LOCAL_PREFIXES` (`src/data/userData.ts`) och i CLAUDE.md, källhuvud överst i varje datafil och svensk text i gränssnittet.
> Arbeta **en fas i taget**. Visa före varje fas vilka filer du tänker skapa och ändra, och vänta på godkännande.
> Kör `npx tsc --noEmit`, `npx eslint .` och `npx jest` efter varje fas. Uppdatera sedan **Status** och **Nästa steg** i CLAUDE.md.

---

## Grundprinciper (får aldrig brytas)

1. **Krisstöd är alltid gratis och kräver aldrig inloggning.** Ingen nivå, betalvägg eller företagsinställning får låsa eller dölja detta:
   - `Crisis Resources`
   - `Vulnerability` (krisstöd och säkerhetsplan)
   - `Self-Harm`
   - `Mental Health`
   - `Child Support`
   - `First Aid`
   - grunderna i `CPR`
   - `Home Preparedness`
   - `Winter Car`
   - `Substance Abuse`
   - SOS-knappen och stödlinjerna (`HelplineList`)
2. **Använd "stöd", inte "behandling".** Appen får inte påstå att den behandlar eller diagnostiserar sjukdom, eftersom den då kan klassas som medicinteknisk produkt (MDR).
3. **Nytt innehåll om hälsa, första hjälpen och säkerhet** ska ha källor i filhuvudet med datum (`Underlag (kontrollerat ÅÅÅÅ-MM-DD)`) och en rad `// GRANSKA: <vem som bör granska>`. Det ska också föras in under **Nästa steg** i CLAUDE.md.
4. **Hälsodata stannar hos användaren.** Ett företag (Enterprise) får aldrig se enskilda användares data, bara anonym sammanställning med minst 5 svar.
5. **Inga nycklar i git.** API-nycklar för köp och liknande ligger i en konfigfil som finns i `.gitignore`, på samma sätt som `firebaseConfig.js`.

---

## Nivåerna

| Nivå | För vem | Hur man får den |
|---|---|---|
| **Gratis** | Den moderna människan | Ladda ner appen |
| **Premium** | Den som vill ta hand om sig mer, äventyraren, och företagaren och chefen | Abonnemang i appen, [PRIS] kr/mån eller [PRIS] kr/år |
| **Enterprise** | Större organisationer som vill skräddarsy appen | Avtal med REDO. Användaren går med via kod eller företagskonto |

Rangordning: `free < premium < enterprise`. En högre nivå innehåller allt som finns i de lägre.

> **Beslut 2026-12-11: nivån Plus är borttagen.** Allt som krävde Plus kräver nu Premium, och Visselblåsning är gratis. Där det står "Plus" längre ner i planen (indelningen och modultabellerna) gäller Premium.
>
> **Beslut 2026-12-13:** den gällande fördelningen står i avsnittet *Fördelning mellan nivåerna* nedan. Modultabellen i fas 3 är uppdaterad, och indelningen i fas 1 är historisk.
>
> **Beslut 2026-12-15 (gren `tier-split`):** uppdelningen Gratis/Premium är skärpt. Gratisversionen har hemberedskap, vinterkit för bilen, första hjälpen, stöd för barn och unga, stöd för psykisk hälsa och visselblåsning, plus allt i `ALWAYS_FREE`. Sju skärmar som var gratis kräver nu Premium (se tabellen nedan). Känsloövningar ligger i `ALWAYS_FREE`. I Lär dig mer är alla artiklar gratis, och bara fliken Videor kräver Premium. #41 Hemmets nödkarta blir gratis, och nivån för #46 Grannsamverkan och #47 Cybersäkerhet hemma beslutas när modulen byggs.

---

## Fördelning mellan nivåerna (beslut 2026-12-13, uppdelningen ändrad 2026-12-15)

Gäller före tabellerna längre ner i planen. Källan för de byggda skärmarna är `src/access/tiers.ts`. Den ska stämma med det här avsnittet. Testet `__tests__/TierSplit.test.tsx` kontrollerar uppdelningen.

### Byggda skärmar

| Nivå | Skärmar |
|---|---|
| **Gratis, får aldrig låsas** (`ALWAYS_FREE`) | Crisis Resources, Vulnerability, Self-Harm, Mental Health, Child Support, Parent Support, Emotion Exercises (beslut 2026-12-15), Shelter, Help Someone, Domestic Violence, First Aid, CPR (även röstguide och hjärtstartare), ICE Card, Home Preparedness, Winter Car, Substance Abuse, Sea Rescue, Walk Safe, Natural Hazards, Road Safety, Situation, Safe Message, Home Fire, Warning Signals, Lost, Water Crisis, Water Site, Whistleblower, Report Deviation |
| **Gratis** | Login, Home, Settings, Privacy Policy, Upgrade, Right Of Access (gratis igen, beslut 2026-12-16) |
| **Gratis att öppna, delar kräver Premium** (`FEATURE_TIER`) | Self-Help Exercises (andning och jordning gratis, meditation och muskelavslappning Premium), Mountain Safety (Larma gratis, Före turen och Råd i fjällen Premium), Ice Safety (Om du går igenom och Hjälpa någon gratis, Isen och Utrustning Premium), Winter Car (fliken Elbil Premium), Parent Support (Förbered samtalet Premium), Crisis Management (kollega och medmänniska gratis, chef Premium), Educational Resources (alla artiklar gratis, fliken Videor Premium – `FEATURE_TIER.videos`, beslut 2026-12-15) |
| **Premium** | Mood Tracking, Trail Map, Safe Circle, Conflict Resolution, Loneliness (stödlinjerna syns alltid, `INNER_GATED`), Leadership Strategies, Work Safety |
| **Premium, flyttade från Gratis 2026-12-15** | Family Plan, Stress Management, Volunteering, Total Defence, Source Criticism, Scams. Right Of Access flyttades hit 2026-12-15 men är gratis igen (beslut 2026-12-16) |
| **Enterprise** | Alarm Center, Alarm Demo, Alarm Building |

### Moduler som inte är byggda

Nivån här gäller när modulen byggs. Numren hänvisar till tabellen i fas 3.

| Nivå | Moduler |
|---|---|
| **Gratis** | #39 Krisplanen på papper, #41 Hemmets nödkarta, #42 Vatten och hygien, #43 Mat och värme utan el, #44 Skyddsrum, #45 Läkemedel och hjälpmedel, #50 Spelproblem, #51 Åska, värme och fästingar, #56 Barnens beredskap. #41 bekräftad som gratis 2026-12-15 |
| **Beslutas när modulen byggs** (2026-12-15) | #46 Grannsamverkan, #47 Cybersäkerhet hemma |
| **Gratis, avvikelse från planen** | #38 Säsongspåminnelser (påminnelser om brandvarnare och VMA-provlarm är säkerhetsråd). Fas 5 punkt 2, VMA och officiella varningar som notis (myndigheternas information vid kris ska alltid gå att nå, som Lägesbild) |
| **Gratis och Premium, avvikelse från planen** | #26 Hot och våld på jobbet: "Vid en händelse" är gratis eftersom det är akut. Förebygga och Efteråt kräver Premium |
| **Premium, privatperson** | #18 Sömnskola, #23 Överlevnadsgrunder, #24 Lavin och paddling, #52 Svamp och bär (Giftinformationscentralens nummer syns alltid) |
| **Premium, chef och företagare** | #25 Kontinuitetsplan, #27 Systematiskt arbetsmiljöarbete, #28 Återgång efter sjukskrivning, #53 Utrymningsledaren, #54 Hjärtstartare på jobbet, #55 Krisledning i praktiken |
| **Enterprise** (fas 4 och modul 57) | Gå med via kod, gruppen "Mitt företag" med egna kontakter och egna moduler, organisationens varumärke, Teampuls (anonym, minst 5 svar), den riktiga larmcentralen, sparade mottagare i Rapportera det som avviker ("Skicka till vaktcentralen") och organisationens säkerhetsansvarige först i fliken Värvning. Själva rapporten och knapparna till Polisen, 114 14 och 112 förblir gratis |

Regler som gäller alla nivåer:
- Inget i `ALWAYS_FREE` får låsas eller döljas, varken av nivå, betalvägg eller organisation.
- Stödlinjer och 112 syns alltid, även på en låst skärm.
- Krisinnehållet i sökningen (`CRISIS_ROUTES`) låses aldrig.
- En länk från en gratisskärm till en låst skärm är aldrig död: den visar `LockedLinkHint` ("🔒 Premium – Ingår i Premium. Tryck för att se vad Premium ger.") och öppnar skärmen, som då visar `UpgradePrompt`.
- En ny modul läggs in i `MODULE_TIER` (och vid behov `FEATURE_TIER`) med nivån i den här tabellen.

---

## Fas 1 – Nivåsystem (utan riktiga köp)

**Nya filer**

- `src/access/tiers.ts`
  - `export type Tier = 'free' | 'plus' | 'premium' | 'enterprise'`
  - `TIER_RANK`
  - `MODULE_TIER: Record<keyof RootStackParamList, Tier>`, som måste ha en nyckel per skärm
  - `ALWAYS_FREE` (listan ovan)
  - `hasAccess(tier, route)`
- `src/access/EntitlementContext.tsx`: en `EntitlementProvider` och hooken `useEntitlement()`, som ger `{ tier, hasAccess(route), source }`.
  - I fas 1 hämtas nivån bara från en utvecklarinställning: AsyncStorage-nyckeln `devTier:`, som bara används när `__DEV__` är sant. I alla andra fall är nivån `free`.
  - Lägg providern i `App.tsx` inuti `AuthProvider`.
- `src/components/RequireTier.tsx`: `withTier(Screen, route)` och `<RequireTier route=… feature="…">`, byggda på samma sätt som `withAuth` och `RequireAuth`.
- `UpgradePrompt`: ett kort som säger vilken nivå som krävs, vad användaren får och har en knapp "Se Premium". Knappen leder till `Upgrade`, som tills vidare är en enkel informationsskärm.
  - Färger: `accent` som yta med `onAccent` som text, enligt reglerna i CLAUDE.md.

**Indelning av befintliga skärmar** (historisk, från 2026-12-02 – se *Fördelning mellan nivåerna* ovan)

| Nivå | Skärmar |
|---|---|
| Gratis | Login, Home, Settings, Privacy Policy, Crisis Resources, Vulnerability, Self-Harm, Mental Health, Child Support, Emotion Exercises, Educational Resources, First Aid, CPR (guider, takthållare, kunskapstest), Home Preparedness, Winter Car, Substance Abuse, Stress Management |
| Plus | Mountain Safety, Trail Map, Sea Rescue, Walk Safe, Mood Tracking, Self-Help Exercises, Loneliness, Conflict Resolution. I CPR: `CprVoiceGuide` och `NearbyAeds`, som spärras inne i skärmen med `<RequireTier>` |
| Premium | Leadership Strategies, Work Safety, Crisis Management (rollen `manager`; rollerna `fellow` och `colleague` är gratis), Whistleblower |
| Enterprise | Alarm Center, Alarm Demo, Alarm Building, samt allt i fas 4 |

> OBS: Loneliness leder till stödlinjer. Låt `HelplineList` och länkarna till stödlinjer synas även på en låst skärm. Spärren ska bara gälla verktygen.

**Ändringar**

- `HomeScreen.tsx`: en märkning "Plus", "Premium" eller "Företag" och en låsikon på verktyg som användaren saknar tillgång till. Ett tryck på ett sådant verktyg öppnar `UpgradePrompt`. Inget verktyg ska döljas, eftersom användaren ska se vad som finns.
- `SettingsScreen.tsx`: när `__DEV__` är sant, en väljare för nivå så att alla nivåer går att prova.
- `navigation/types.ts`: lägg till `Upgrade`.

**Tester**: `__tests__/Tiers.test.ts`

- Alla skärmar i `RootStackParamList` har en nivå.
- Alla i `ALWAYS_FREE` är `free`.
- `hasAccess` följer rangordningen.
- `withTier` visar `UpgradePrompt` för `free` på en Plus-skärm.

---

## Fas 2 – Riktiga köp (Premium)

- Använd **RevenueCat** (`react-native-purchases`). Det fungerar för både App Store och Google Play och hanterar kvitton, förnyelse och återställning.
  - Rättigheten (entitlement) heter `premium`.
  - Produkterna heter `redo_premium_monthly` och `redo_premium_yearly`.
- Köp ska fungera **utan konto**, med RevenueCats anonyma id. När användaren loggar in kopplas köpet till Firebase-uid med `Purchases.logIn(uid)`.
- `EntitlementContext` läser `customerInfo.entitlements.active` och lyssnar på uppdateringar.
- Skärmen `Upgrade` blir en riktig betalvägg och ska innehålla:
  - nivåerna, med priser från butiken (aldrig hårdkodade)
  - "Återställ köp"
  - text om förnyelse och hur man avslutar
  - länkar till villkor och integritetspolicy, som butikerna kräver
- Ta ställning till Apples familjedelning för Premium (den var tänkt för Plus, som togs bort 2026-12-11).
- `privacyPolicy.ts`: lägg till RevenueCat som personuppgiftsbiträde.
- `CLAUDE.md`: beskriv hur man testar med sandbox-konton.

---

## Fas 3 – Nytt innehåll

Följ befintliga mönster:

- data i `src/data/<namn>.ts` med källhuvud
- checklistor med `PrepCategory` och `items()` från `checklist.ts`
- ett eget `STORAGE_PREFIX` som läggs in i `LOCAL_PREFIXES`, så att det följer med vid export och radering
- nya flikar som `tab`-parameter i `navigation/types.ts`

| # | Modul | Var | Nivå | Innehåll | Källor |
|---|---|---|---|---|---|
| 1 | Familjens krisplan | Ny skärm `Family Plan`, `data/familyPlan.ts` | Gratis | Mötesplats, kontaktlista, vem som hämtar barnen, var viktiga papper finns och vem som har nyckel. Sparas lokalt (`familyPlan:`). Dela som text via `Share` | MCF "Om krisen eller kriget kommer", Krisinformation.se |
| 2 | Strömavbrott timme för timme | Ny flik `power` i Home Preparedness | Gratis | De första timmarna, första dygnet och flera dygn. Värme utan el, mat, att hålla mobilen laddad, frys och kyl, och brandrisk med levande ljus | Krisinformation.se, MCF, Elsäkerhetsverket |
| 3 | Matlagerkalkylator | Ny flik `calc` i Home Preparedness | Gratis | Antal vuxna, barn, husdjur och dagar ger mängden vatten, energi och kontanter. Använd `PREP_DAYS`, `WATER_MIN_L`/`WATER_MAX_L` och `CASH_PER_ADULT` | Livsmedelsverket, Riksbanken |
| 4 | Evakueringsväska | Utöka fliken `war` ("Om du behöver utrymma") med en checklista | Gratis | Packlista för att lämna hemmet snabbt | MCF |
| 5 | Väder och natur | Ny skärm `Natural Hazards` | Gratis | Storm, översvämning, skogsbrand, värmebölja och snöoväder. Före, under och efter | SMHI, Krisinformation.se, MCF |
| 6 | Husdjur i kris | Ny kategori i `preparedness.ts` | Gratis | Mat, mediciner, transportbur och vaccinationsintyg | Jordbruksverket, Krisinformation.se |
| 7 | På vägen | Ny skärm `Road Safety` med flikarna `accident` och `wildlife` | Gratis | Olycksplats: stanna, varna, larma, rädda. Viltolycka: ring 112, märk platsen, rör inte djuret | Trafikverket, NVR (viltolycka.se), Polisen |
| 8 | Elbil och bilproblem i kyla | Ny flik `ev` i Winter Car | Premium | Räckvidd i kyla, förvärmning, starthjälp och däckbyte | Trafikverket, Transportstyrelsen |
| 9 | Fler avsnitt i första hjälpen | Utöka `data/firstAid.ts` | Gratis | Stroke (AKUT), hjärtinfarkt, allergisk chock, luftvägsstopp hos vuxna, barn och spädbarn, HLR på spädbarn, brännskador, förgiftning (Giftinformationscentralen 010-456 67 00), nedkylning, värmeslag, huggorm, epilepsi och lågt blodsocker. `// GRANSKA: läkare/sjuksköterska` | 1177, HLR-rådet, Röda Korset |
| 10 | Nödkort (ICE) | Ny skärm `ICE Card` | Gratis | Blodgrupp, allergier, läkemedel och anhöriga. **Sparas bara lokalt** (`iceCard:`), eftersom det är hälsodata. En helskärmsvy att visa för räddningspersonal | 1177 |
| 11 | Prata med barn om kris, krig och nyheter | Ny flik i Child Support, för vuxna | Gratis | Råd per ålder (3–6, 7–12, 13+) | MCF, BRIS, Rädda Barnen |
| 12 | Trygg på nätet | Ny flik i Child Support | Gratis | Nätmobbning, och vad du gör om någon vuxen beter sig konstigt online: spara, blockera, berätta, anmäl. **Håll det på mönsternivå**, utan exempelrepliker | BRIS, Polisen, Ecpat |
| 13 | Sorg och skilsmässa hos barn | Ny flik i Child Support | Gratis | Hur barn reagerar och vad som hjälper | BRIS, 1177 |
| 14 | Föräldraläge | Ny flik i Child Support | Premium (bara Förbered samtalet, råden är gratis) | Samtalsstöd och frågor till vuxna som oroar sig för ett barn | Föräldralinjen (Mind), BRIS för vuxna |
| 15 | Hjälp någon annan | Ny skärm `Help Someone`, länkad från Mental Health och Vulnerability | **Gratis (ALWAYS_FREE)** | Hur du stöttar en vän med självmordstankar: fråga rakt ut, lyssna, ta det på allvar, hjälp hen att söka hjälp och lämna inte hen ensam vid akut fara (112). Ta också hand om dig själv efteråt. `// GRANSKA: klinisk kompetens` | Mind, 1177, Nationellt centrum för suicidforskning (NASP) |
| 16 | Panikknapp | En stor knapp på Home som öppnar en andningsanimation direkt. Widget senare (fas 5) | Gratis | Återanvänd andningsövningen från Self-Help Exercises | – |
| 17 | Sorg och förlust, utmattning | Nya ämnen i `conditions.ts` och Mental Health | Gratis | Samma struktur som de befintliga ämnena | 1177 |
| 18 | Sömnskola | Ny skärm `Sleep School` | Premium | Ett program på 4–6 veckor med sömndagbok och veckosteg, byggt på KBT-principer, formulerat som stöd. `// GRANSKA` | 1177 |
| 19 | Min trygga krets | Ny skärm `Safe Circle` | Premium | 3–5 utvalda personer. Ett tryck skickar ett färdigt sms ("Kan du ringa mig?"), med position om användaren vill. Sparas lokalt | – |
| 20 | Isvett | Ny skärm `Ice Safety` | Gratis att öppna, Isen och Utrustning Premium | Istjocklek, isdubbar, ispik, sällskap, och vad du gör om du går igenom isen | Svenska Livräddningssällskapet, Skridskonätet |
| 21 | Allemansrätten och vildmarksvett | Ny flik i Mountain Safety, eller en egen skärm | Gratis | Vad som är tillåtet, eldning och eldningsförbud | Naturvårdsverket |
| 22 | Gå vilse | Ny skärm `Lost` | Gratis | Barnläge med stora bilder ("krama ett träd", stanna, ropa och lyssna) och vuxenläge | Polisen (fjällräddningen), Missing People |
| 23 | Överlevnadsgrunder | Ny skärm `Survival` | Premium | Värme, skydd, vatten, eld, karta och kompass, nödsignaler (tre signaler) | Försvarsmakten (överlevnadsmaterial), Fjällsäkerhetsrådet |
| 24 | Paddling och lavin | Ny flik `avalanche` i Mountain Safety, och en egen paddlingsdel | Premium | Lavinprognos, utrustning och flytväst | lavinprognoser.se, Svenska Kanotförbundet |
| 25 | Kontinuitetsplan för företaget | Ny skärm `Business Continuity` | Premium | Mall: strömavbrott, IT-attack, personalbortfall, leverantörer. Sparas lokalt eller i org-konfigurationen (fas 4) | MCF, Företagarna |
| 26 | Hot och våld på jobbet | Ny skärm `Workplace Violence` | Premium, men "Vid en händelse" gratis (beslut 2026-12-13) | Förebygga, vid en händelse och efteråt | Arbetsmiljöverket (AFS) |
| 27 | Systematiskt arbetsmiljöarbete | Flik i Work Safety | Premium | Mall för riskbedömning, åtgärdslista och årlig uppföljning | Arbetsmiljöverket |
| 28 | Återgång efter sjukskrivning | Ny skärm `Return To Work` | Premium | Stöd för både chef och medarbetare | Försäkringskassan, Arbetsmiljöverket |
| 29 | Bedrägerier | Ny skärm `Scams` | Gratis | Bluffsamtal, falska sms, BankID-bedrägerier och kärleksbedrägerier. Vad du gör om du drabbats (ring banken, spärra, polisanmäl) | Polisen, Konsumentverket, Svenska Bankföreningen |
| 30 | **Hitta din roll** – frivilliga organisationer | Ny skärm `Volunteering`, data i `src/data/volunteering.ts` (finns redan) | Gratis | Se avsnittet *Modul 30* nedan | Regeringen, Civilförsvarsförbundet, Missing People, Polisen, SSRS |
| 31 | **Lägesbild** – följ vad som händer nu | Ny flik `situation` i Home Preparedness (eller egen skärm `Situation`), data i `src/data/situation.ts` (finns redan) | Gratis | Se avsnittet *Modul 31* nedan | Krisinformation.se, SMHI, Trafikverket, Flightradar24, ADS-B Exchange |
| 32 | **Jag är i säkerhet** – snabbt besked till familjen | Stor knapp på startsidan + i Min trygga krets | Gratis | Se *Modul 32* | – |
| 33 | **Oro för omvärlden** | Nytt ämne i Mental Health, data i `src/data/worldWorry.ts` (finns) | Gratis | Se *Modul 33* | 1177, MCF, MPF |
| 34 | **Brand i hemmet** | Ny skärm `Home Fire`, data i `src/data/homeFire.ts` (finns) | Gratis | Checklista, rädda–varna–larma–släck, rök, stekpannebrand, familjens utrymningsplan | MCF, Brandskyddsföreningen |
| 35 | **VMA och Hesa Fredrik** | Ny skärm `Warning Signals`, data i `src/data/vma.ts` (finns) | Gratis | Signalerna med ljud, vad du gör, nästa provlarm | MCF, Krisinformation.se |
| 36 | **Totalförsvarsplikt och krigsplacering** | Ny skärm `Total Defence`, data i `src/data/totalDefence.ts` (finns) | Gratis | Värnplikt, civilplikt, allmän tjänsteplikt, "Är jag krigsplacerad?" | Plikt- och prövningsverket, MCF, regeringen |
| 37 | **Källkritik och desinformation** | Ny skärm `Source Criticism`, data i `src/data/sourceCriticism.ts` (finns) | Gratis | Kolla innan du delar, varningstecken, pålitliga källor | MPF, Krisinformation.se |
| 38 | **Säsongspåminnelser** | Inställningar + lokala notiser | Gratis (beslut 2026-12-13) | Se *Modul 38* | – |
| 39 | **Krisplanen på papper** | Knapp i Familjens krisplan och Nödkort | Gratis | Se *Modul 39* | – |
| 40 | **Våld i nära relationer** | Ny skärm `Domestic Violence` | **Gratis (ALWAYS_FREE)** | Se *Modul 40* | Kvinnofridslinjen, 1177, Polisen. `// GRANSKA: klinisk och juridisk granskning` |
| 41 | **Hemmets nödkarta** | Ny skärm `Home Map` | Gratis | Foto + anteckning: huvudkran, elcentral, ventilation, gaskran, brandsläckare. Sparas lokalt (`homeMap:`) | – |
| 42 | Vatten och hygien utan rinnande vatten | Ny flik `water` i Home Preparedness | Gratis | Förvara och rena vatten, nödtoalett, hygien | Livsmedelsverket, MCF |
| 43 | Laga mat och hålla värmen utan el | Ny flik `heat` i Home Preparedness | Gratis | Stormkök, värme, **kolmonoxidvarning** (aldrig grill/gasol inomhus) | MCF, Elsäkerhetsverket |
| 44 | Skyddsrum och "stanna inne" | Ny skärm `Shelter` | Gratis | Hitta närmaste skyddsrum (länk till MCF:s karta), vad du tar med, stäng ventilation | MCF |
| 45 | Läkemedel, hjälpmedel, äldre och funktionsnedsättning | Ny flik i Home Preparedness | Gratis | Läkemedelsförråd, el-beroende hjälpmedel, hemtjänst vid kris | 1177, MCF |
| 46 | Grannsamverkan i kris | Ny flik i Hitta din roll | Beslutas när modulen byggs (2026-12-15; Hitta din roll är Premium) | Känn dina grannar, äldre grannar, dela resurser | Samverkan mot brott, MCF |
| 47 | Cybersäkerhet hemma | Ny skärm `Cyber Home` | Beslutas när modulen byggs (2026-12-15) | Lösenordshanterare, tvåstegsverifiering, säkerhetskopior, uppdateringar | CERT-SE, MCF |
| 48 | Psykologisk första hjälp | Ny flik i Hjälp någon annan | Gratis | Stötta någon direkt efter en olycka: lugn, trygghet, kontakt, hopp | Röda Korset, 1177. `// GRANSKA` |
| 49 | Normala krisreaktioner | Nytt ämne i Mental Health | Gratis | Vad som är vanligt efter en svår händelse och när man ska söka hjälp | 1177. `// GRANSKA` |
| 50 | Spelproblem | Nytt ämne i Substance Abuse | Gratis | Varningstecken, stöd, självavstängning (Spelpaus) | Stödlinjen för spel, Spelpaus.se |
| 51 | Åska, värme, fästingar | Ny flik i Natural Hazards / Mountain Safety | Gratis | Åska ute, värmebölja, fästingar och TBE. **Fästingar och TBE klart 2026-12-13** (händelsen `tick` i Natural Hazards, påminnelse 1 februari). Värmebölja fanns redan. Åska ute får en egen plan | SMHI, 1177, Folkhälsomyndigheten |
| 52 | Plocka svamp och bär säkert | Ny skärm `Foraging` | Premium | Giftiga förväxlingar (endast varning – aldrig artbestämning i appen), Giftinformationscentralen | Giftinformationscentralen |
| 53 | Utrymningsledaren | Ny flik i Work Safety | Premium | Rollen, checklista, återsamlingsplats | Arbetsmiljöverket, Brandskyddsföreningen |
| 54 | Hjärtstartare på jobbet | Ny flik i Work Safety | Premium | Placering, registrering i Hjärtstartarregistret, kontroll, utbildning | HLR-rådet, Hjärtstartarregistret |
| 55 | Krisledning i praktiken | Utöka Crisis Management (chef) | Premium | Mallar: lägesbild, beslutslogg, kommunikationsplan | MCF |
| 56 | Barnens beredskap | Ny skärm `Kids Ready` | Gratis | Barnens egen redo-väska, beredskapsquiz med märken, lekfull ton | MCF, BRIS |

Lägg in de nya modulerna i `TOOL_GROUPS` på `HomeScreen.tsx`, i rätt grupp, och i `MODULE_TIER`.

---

### Modul 30 – Hitta din roll (frivilligt engagemang)

Hör ihop med hemsidans budskap "Alla har en roll": efter "klara dig själv" kommer "hjälp andra". Nivå **Gratis**.

**Data:** `src/data/volunteering.ts` är redan skriven – `SKILLS`, `CATEGORIES`, `ORGS` (25 organisationer, varav de 18 frivilliga försvarsorganisationerna), `suggestOrgs()`, `INTRO` och `DISCLAIMER`. Rader märkta `// GRANSKA` ska kontrolleras innan publicering (öppna varje länk).

**Skärmen `Volunteering`:**
1. Rubrik "Hitta din roll" och `INTRO`.
2. **"Vad kan du bidra med?"** – chips från `SKILLS` (flerval). Valen sparas lokalt (`volunteerSkills:` i `LOCAL_PREFIXES`).
3. Resultatlista från `suggestOrgs(valda)`, grupperad per `CATEGORIES`. Varje kort: namn, `text`, "Så kommer du igång" (`howToStart`), knapp "Till organisationens webbplats" (`Linking.openURL`), märkning "Frivillig försvarsorganisation" om `ffo`, "Från 18 år" om `minAge`.
4. Ingen markering = visa alla, grupperade.
5. `DISCLAIMER` längst ner i `muted`.
6. Stil: **skarp** (beredskap) enligt `REDO_TEMA.md`; kortens toppkant `accent`.

**Kopplingar:**
- Startsidan: lägg verktyget i gruppen **HEM OCH BEREDSKAP** (eller en egen grupp "GÖR SKILLNAD" sist om det passar bättre).
- Beredskapskollen: när resultatet är 7/7, visa länk "Du är redo – hitta din roll →" till `Volunteering`.
- Fjällsäkerhet och Sjöräddning: liten länk "Bli frivillig räddare" till `Volunteering` med förvald kategori.

**Regler:**
- Inga logotyper från organisationerna utan skriftligt tillstånd. Inga påståenden om samarbete.
- Endast länkar ut – ingen inloggning eller anmälan i appen till organisationerna.
- Test: varje `ORGS`-post har giltig `https://`-länk, minst en `skill`, och en `category` som finns i `CATEGORIES`.

**Framtida samarbete (inte kod nu):** kontakta Missing People och drönarorganisationer om att visa pågående sökinsatser nära användaren – kräver avtal och deras API/flöde.

### Modul 31 – Lägesbild

Länkar för att själv följa läget: officiella källor först, flygspårning sedan. Nivå **Gratis**.

- Data finns i `src/data/situation.ts`: `SITUATION_GROUPS` (Officiell information: Krisinformation.se, SMHI, Trafikverket; Flyg i realtid: Flightradar24, ADS-B Exchange), `AIR_NOTE` och `SITUATION_DISCLAIMER`.
- **Endast länkar ut** med `Linking.openURL` – ingen webbvy och ingen inbäddning (tjänsternas villkor).
- Officiella källor märks "Officiell" och visas först.
- `AIR_NOTE` visas tydligt (ram i `accent`, text i `text`) direkt under gruppen "Flyg i realtid".
- `SITUATION_DISCLAIMER` längst ner i `muted`.
- Stil: skarp. Placering på startsidan: gruppen **HEM OCH BEREDSKAP**, verktyget "Lägesbild".
- Test: alla länkar börjar med `https://`, officiella länkar ligger före övriga.

### Modul 32 – Jag är i säkerhet
En stor knapp "Jag är i säkerhet" (på startsidan under SOS, och i Min trygga krets). Ett tryck öppnar ett färdigt sms till valda personer: "Jag är i säkerhet. [Plats om användaren vill.] /Skickat från REDO". Inga servrar behövs – använd telefonens sms-app (`Linking` med `sms:`). Kontakterna sparas lokalt. Senare (Enterprise): samma knapp rapporterar till organisationens larmcentral.

### Modul 33 – Oro för omvärlden
Data i `src/data/worldWorry.ts`. Visas i psykisk hälsa med **mjuk** stil (inga versaler, inga mono-etiketter). Knapp "Prata med barn om kris" till Child Support. `SEEK_HELP` sista punkten visar alltid 90101/112. Ska också länkas från beredskapskollen och Lägesbild ("Känns det här oroande? Läs om oro för omvärlden").

### Modul 34–37
Data finns i `src/data/homeFire.ts`, `vma.ts`, `totalDefence.ts`, `sourceCriticism.ts`. Alla har `// GRANSKA`-rader. För VMA: spela signalerna med syntes enligt `synth` (aldrig påhittade ljud), visa "Nästa provlarm" (beräkna första helgfria måndagen i `TEST_MONTHS` kl. 15.00 – testa mot röda dagar), och en tydlig rad "Detta är bara en uppspelning".

### Modul 38 – Säsongspåminnelser
**Klar 2026-12-13 (Android):** VMA-provlarm, brandvarnaren (varje månad enligt källorna, inte kvartalsvis), hemberedskapen (Beredskapsveckan, vecka 39), vinterbilen (1 oktober) och nödkortet (januari). Fästingar och TBE (1 februari, före säsongen) kom med modul 51 2026-12-13. iPhone saknas än.

Lokala notiser (inga servrar), av/på per påminnelse i Inställningar. Förslag: inför VMA-provlarm (kvällen innan), testa brandvarnaren (kvartalsvis), rotera matförrådet (halvårsvis), vinterutrusta bilen (hösten), fästingar och TBE (våren), kontrollera nödkortet (årligen). Texterna ska vara lugna – aldrig skrämmande.

### Modul 39 – Krisplanen på papper
Knapp "Skriv ut" som skapar en PDF (t.ex. `react-native-html-to-pdf`) med familjens krisplan, nödkort (om användaren väljer det), viktiga nummer (112, 113 13, 1177, 90101) och P4. Delas via telefonens delningsmeny. Hälsodata tas bara med efter aktivt val.

### Modul 40 – Våld i nära relationer
Måste byggas med extra omsorg:
- **Snabbstängning**: en tydlig knapp "Lämna snabbt" som direkt byter till startsidan och rensar skärmen från historiken.
- **Diskret läge**: verktyget kan döljas från startsidan och nås via sök. **Sökningen är byggd 2026-12-14** (sökrutan överst på startsidan). När verktyget är dolt visas det och Kvinnofridslinjen i sökningen bara när frågan innehåller ett specifikt ord (våld, misshandel, slår mig, hotar mig, hotad, våldtäkt, övergrepp, kvinnofrid, våld i nära relation) – aldrig som en bredare träff. Krisblocket med 112 och Hjälplinjen visas som vanligt. Sökrutan stänger alltid av tangentbordets inlärning (`IME_FLAG_NO_PERSONALIZED_LEARNING`, egen Android-modul `IncognitoKeyboardModule.kt`), så att sökorden inte hamnar i tangentbordets förslag. På iPhone finns ingen motsvarande flagga – där stänger `autoCorrect={false}` och `spellCheck={false}` av förslagen. Sökningar sparas aldrig.
- Innehåll: varningstecken, säkerhetsplan (sparas lokalt, kan raderas med ett tryck), stödlinjer (Kvinnofridslinjen, Polisen 112/114 14, Brottsofferjouren), stöd för barn som ser våld.
- Alltid gratis och utan inloggning (lägg i `ALWAYS_FREE`). `// GRANSKA: av sakkunnig innan publicering.`

### Modul 41–56
Klart 2026-12-13: #42 (fliken Vatten och hygien), #43 (fler råd i fliken Strömavbrott), #44 (skärmen `Shelter`, ALWAYS_FREE, grupp Totalförsvaret) och #45 (fliken Läkemedel och omsorg).

Se tabellen. Bygg i den ordning som passar, men **32, 33 och 34 först**.

### Modul 57 – Rapportera det som avviker (Drönarobservation)
Ny skärm `Report Deviation` i gruppen Totalförsvaret. Nivå **Gratis** (ALWAYS_FREE). Användaren gör en rapport enligt de sju S:en och skickar den själv – appen skickar aldrig något.

- **Del 1 – klar 2026-12-11:** fliken Drönarobservation i fem steg (typ, storlek och lampor med bilder, detaljer med automatisk tid och position i WGS 84 och SWEREF 99 TM, och skicka). Knapparna Kopiera rapport, Dela, Skicka sms, Tipsa polisen, Ring 114 14 och Ring 112. Lokal logg (`droneLog:`) som kan raderas. `// GRANSKA` mot Polisen och Försvarsmakten.
- **Del 1b – klar 2026-12-11:** flikarna **Till sjöss** (Kustbevakningens ledningscentral 0776-70 60 00 och lc@kustbevakningen.se) och **Värvning** (Säkerhetspolisens råd om värvningsförsök, 010-568 70 00, krypterat tipsformulär och broschyren Personlig säkerhet). Gratis, inget sparas, Ring frågar först. `// GRANSKA` mot Kustbevakningen och Säkerhetspolisen.
- **Att kontrollera:** ska allmänheten tipsa Marinen direkt (tips@mil.se, vakthavande befäl)? Står bara som `// KONTROLLERA` i `src/data/seaReport.ts`.
- **Del 2 – klar 2026-12-13 (utom Enterprise):** steget Flygväg där användaren trycker ut var drönaren flög (numrerade punkter, högst 12; tid, riktning och höjd anges för hela observationen i steget Detaljer), punkterna i rapporten under FLYGVÄG, en kartbild och knappen Mejla rapport med karta som öppnar användarens egen mejlapp med bilden som bilaga. Kartbilden sparas aldrig i loggen. Kvar:
  - **Enterprise:** sparade mottagare, till exempel "Skicka till vaktcentralen". Mottagarna sätts av organisationen. Själva rapporten och knapparna för Polisen, 114 14 och 112 förblir gratis.
  - **Enterprise, fliken Värvning:** organisationens egen säkerhetsansvarige som första kontakt (namn och nummer satta av organisationen), före Säkerhetspolisen. Byggs inte nu. Anteckningar om värvningsförsök sparas aldrig i appen, inte heller i Enterprise.

---

## Fas 4 – Enterprise (skräddarsydd app för företag)

**Idé:** en och samma app i butikerna. När användaren går med i en organisation laddas organisationens **konfiguration** och appen anpassas utan ett eget bygge per kund. Egna byggen per kund (white label) görs först senare, och bara för stora kunder.

**Datamodell i Firestore** (EU-region)

```
orgs/{orgId}
  name, createdAt, seats, validUntil
  joinCodes: string[]          // t.ex. "ACME-2026"
  emailDomains: string[]       // valfritt, för automatisk anslutning
  branding: { logoUrl, primary, accent, appTitle? }
  modules: { hidden: string[] }     // får ALDRIG innehålla något från ALWAYS_FREE
  contacts: [{ title, name?, phone?, url?, text }]   // företagshälsovård, säkerhetsansvarig, HR, intern jour
  customModules: OrgModule[]
  alarm: { buildings: [...], roles: [...] }          // flytta larmmodulens demodata hit
orgs/{orgId}/members/{uid}   { role: 'member' | 'admin', joinedAt }
orgs/{orgId}/pulse/{weekId}  { counts: {...} }       // bara sammanställt, se nedan
```

**I appen**

- `src/access/OrgContext.tsx`: hämtar `orgs/{orgId}` för inloggade medlemmar.
  - Konfigurationen cachas offline (`orgConfig:` i `LOCAL_PREFIXES`).
  - Medlemskap ger nivån `enterprise` i `EntitlementContext`.
- **Gå med**: i Inställningar ska det gå att gå med via en kod. E-postdomän och SSO kommer senare: Microsoft Entra ID och Google Workspace via Firebase Identity Platform (OIDC/SAML).
- **Varumärke**: organisationens logga visas på startsidan bredvid REDO-märket ("REDO för Acme"). `primary` och `accent` ersätter temats färger **bara om de klarar 4,5:1** mot sina on-färger i båda teman. Annars används REDO:s färger. Kontrollen läggs i `theme.ts` och testas i `Theme.test.tsx`.
- **"Mitt företag"**: en ny grupp överst på startsidan med kontaktpersoner, egna moduler och larmcentralen.
- **Egna moduler**: typen `OrgModule = { id, emoji, title, text, sections: [{ heading, body, checklist?: string[] }], links: [{ title, url, tel? }] }`. De visas i en generisk skärm `Org Module`. `body` är ren text med radbrytningar och får inga HTML- eller skript-element.
- **Dölja moduler**: organisationen får dölja moduler, men aldrig något i `ALWAYS_FREE`. Kontrollera det både i appen (filtrera bort) och i `firestore.rules`.
- **Larmcentralen**: tas ur demoläget och blir en Enterprise-funktion kopplad till organisationens byggnader och roller. Följ punkt 14 i CLAUDE.md: push via server (FCM/APNs), bekräftad leverans och sms som reserv. Detta är ett eget delprojekt.
- **Teampuls**: frivillig och anonym incheckning varje vecka ("Hur har veckan varit?", 1–5).
  - Skrivs som en ökning av en räknare per vecka, utan uid.
  - Administratören ser bara resultatet om **minst 5** har svarat.
  - Inga enskilda svar ska gå att läsa.
- **Firestore-regler**:
  - Medlemmar får läsa sin egen organisation.
  - Bara `admin` får skriva konfigurationen.
  - Ingen i organisationen får läsa en annan användares `moods`, `substanceLog` eller säkerhetsplaner.
  - Skriv tester för reglerna med Firebase-emulatorn.

**Administration**

- Fas 4a: REDO lägger upp konfigurationen manuellt, i Firebase-konsolen eller med ett skript i `scripts/org-admin.js`.
- Fas 4b: en enkel administrationsportal på webben (eget projekt, Firebase Hosting) där kundens administratör redigerar kontakter, egna moduler och varumärke och ser teampulsen.

**Distribution och avtal** (inte kod, men ska stå i CLAUDE.md)

- Appen kan delas ut via Managed Google Play och Apple Business Manager till företagstelefoner.
- Varje kund behöver ett personuppgiftsbiträdesavtal (DPA). Uppdatera DPIA:n och integritetspolicyn med ett avsnitt om användning genom en organisation.

---

## Fas 5 – Tvärgående funktioner

1. **Offline först.** Allt i Gratis ska fungera utan nät. Kontrollera att inget i ALWAYS_FREE hämtar data från nätet för att kunna visas.
2. **Varningar.** VMA och officiella varningar som notis, via Krisinformation.se:s öppna API. Kontrollera villkoren först. Nivå: Gratis (beslut 2026-12-13).
3. **Fler språk.** Bryt ut texterna till i18n, till exempel `i18next`. Börja med engelska, sedan arabiska, ukrainska och finska. Krisnumren ändras inte.
4. **Kunskapstest och märken** per modul, med samma mönster som `cprTest:`. Enterprise kan visa vem som har gjort ett test, men bara med samtycke.
5. **Widget på hemskärmen** med SOS (112), panikknappen och Självmordslinjen 90101.

---

## Startprompt

> Läs `CLAUDE.md` och `REDO_PLAN.md`. Börja med **Fas 1**. Visa först vilka filer du tänker skapa och ändra och hur du delar in skärmarna, och vänta på mitt ok innan du skriver kod.

---

## Fas 4 – Nya moduler efter lansering av gratisversionen (förslag 2026-12-15)

> **Status:** förslag, inte beslutat. Inget byggs förrän gratisversionen är publicerad på Google Play.
> Nivån för varje modul är ett förslag; Ronnie beslutar när modulen byggs. Krisinnehåll följer regeln att det som behövs i en akut situation alltid är gratis (`ALWAYS_FREE`).
> Prioritet: **1** = bygg först, **2** = därefter, **3** = senare.

### Gratis – säkerhet för alla

| # | Modul | Var | Nivå (förslag) | Innehåll | Källa | Prio |
|---|---|---|---|---|---|---|
| 57 | Offline-läge | Hela appen | Gratis | Allt krisinnehåll (texter, checklistor, stödlinjer, Nödkort) fungerar utan nät. Visa tydligt när appen är offline och när innehållet senast uppdaterades. | – | 1 |
| 58 | Strömavbrott steg för steg | Ny flik i Home Preparedness | Gratis | Första timmen, första dygnet, första veckan. Mat i kyl och frys, värme, ljus, kommunikation, vatten. | MCF, Livsmedelsverket. `// GRANSKA` | 2 |
| 59 | Radio vid kris | Ny sektion i VMA | Gratis | Lyssna på P4 vid kris. P4-frekvens per region. Batteri- och vevradio. | Sveriges Radio, MCF. `// GRANSKA` | 2 |
| 60 | Pågående dödligt våld | Ny skärm | Gratis (`ALWAYS_FREE`) | Myndigheternas råd: fly, sätt dig i säkerhet, larma 112. Ingen detalj om gärningsmän eller metoder. | Polisen. `// GRANSKA` | 2 |
| 61 | Hjärtstartare i närheten | Ny sektion i CPR | Gratis (`ALWAYS_FREE`) | Länk till Hjärtstartarregistret / karta över närmaste hjärtstartare. | Hjärtstartarregistret | 2 |
| 62 | Husdjur i kris | Ny flik i Home Preparedness | Gratis | Förråd för djur, evakuering med djur, djur vid strömavbrott och kyla. | Jordbruksverket, MCF. `// GRANSKA` | 3 |
| 63 | Fler språk och lättläst svenska | Hela appen (krisinnehåll först) | Gratis | Engelska, arabiska, ukrainska, somaliska m.fl. samt lättläst svenska. Börja med `ALWAYS_FREE`-skärmarna. | MCF:s broschyr finns på flera språk | 1 |

Redan planerat sedan tidigare (oförändrat): nödvattenkarta per kommun, rapportera misstänkt aktivitet (Försvarsmakten, Kustbevakningen m.fl.), varningstecken på värvningsförsök på arbetsplatser, förslag från användare i appen, #47 Cybersäkerhet hemma.

### Premium – verktyg och bekvämlighet

| # | Modul | Var | Nivå (förslag) | Innehåll | Prio |
|---|---|---|---|---|---|
| 64 | Påminnelser | Ny skärm + notiser | Premium | Byt vatten, kolla batterier, testa brandvarnaren, provlarm (första helgfria måndagen i mars, juni, september och december kl. 15). Användaren väljer vilka. Sparas lokalt. | 1 |
| 65 | Hemförrådet | Ny skärm | Premium | Lista över förrådet med bäst före-datum och kalkylator: "en vecka för X vuxna och Y barn = …". Sparas lokalt. | 2 |
| 66 | Evakueringsväska | Ny skärm | Premium | Personlig checklista per familjemedlem. | 2 |
| 67 | Beredskap på 52 veckor | Ny skärm | Premium | Ett litet steg i veckan, med framsteg. Ger återkommande användning. | 3 |
| 68 | Dela krisplanen | Family Plan | Premium | Dela familjens krisplan, mötesplatser och kontaktkort med familjemedlemmar. Kräver beslut om lagring och integritet först. | 3 |

### Enterprise

| # | Modul | Nivå | Innehåll | Prio |
|---|---|---|---|---|
| 69 | Övningsläge | Enterprise | Testa larm utan att det blir ett riktigt larm. Visa svarstider efteråt. | 2 |
| 70 | Kvittens på rutiner | Enterprise | Personalen bekräftar att de läst krisplan eller utrymningsrutin. | 3 |
| 71 | Krisledningsstöd | Enterprise | Checklistor för den som leder arbetet när något händer. | 3 |

### Under utredning – partnerlänkar till butiker

| # | Modul | Nivå | Innehåll | Prio |
|---|---|---|---|---|
| 72 | Köp det du saknar | Gratis att se | Länkar från checklistor (hemförråd, vinterkit, evakueringsväska) till butiker som säljer produkterna, via affiliate-avtal med provision på förmedlad försäljning. | 3 |

Villkor om modulen byggs (beslutas innan):
- **Aldrig i krisinnehåll.** Inga butikslänkar i `ALWAYS_FREE`-skärmar, VMA, Krisresurser, Självskada, Våld i nära relationer, Nödkort eller andra akuta lägen. Bara i planerande checklistor.
- **Tydlig märkning.** Varje länk märks som reklam/partnerlänk, och appen förklarar att REDO kan få provision. Råden i appen får aldrig styras av vilka produkter som ger provision.
- **Integritet.** Ingen spårning eller delning av användardata med butiker utöver det affiliate-länken själv innebär. Uppdatera integritetspolicyn och höj `PRIVACY_VERSION`.
- **Partners.** Bara seriösa butiker. Avtal via etablerat affiliate-nätverk eller direkt med butik. Avtalen hålls utanför AI-verktygen (kunddata/avtal enligt säkerhetsplanen).
- **Butiksregler.** Kontrollera Google Plays och Apples regler för externa länkar till fysiska produkter innan modulen byggs.
