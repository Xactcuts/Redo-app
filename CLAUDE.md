# REDO (MentalHealthApp)

**REDO** är en svensk app i React Native för psykisk hälsa, stöd i kris och beredskap. Undertexten är "Stöd och beredskap – när det behövs". Användaren kan öppna appen utan konto. Inloggning behövs bara för att spara data som humörlogg, trygghetsplan och substanslogg. Allt i gränssnittet är på svenska.

> Projektet ligger i `D:\Mental\MentalHealthApp`.
> Namnet under appikonen är REDO (Android `strings.xml`, iOS `CFBundleDisplayName`). Det interna namnet `MentalHealthApp` (paket, `app.json` och modulnamn) är kvar med flit, eftersom ett byte bryter bygget.

## Vad appen gör

**Startsidan (`HomeScreen`)**
- En tunn gul remsa överst, `TOTALFÖRSVARET BÖRJAR HEMMA` (`accent`/`onAccent`, `fonts.label`). Den finns bara på startsidan.
- REDO-logotypen (`src/components/RedoLogo.tsx`: skölden `RedoMark` och undertexten), SOS-knappen och kugghjulet till Inställningar. Under dem datum och hälsning i `fonts.display`.
- **Jag är i säkerhet** (`src/components/SafeButton.tsx`, modul 32) direkt under hälsningen: stor grön knapp (`successBg`/`onSuccess`, aldrig röd). Med sparade mottagare öppnar ett tryck sms-appen med "Jag är i säkerhet. [kartlänk] /Skickat från REDO" till alla. Utan mottagare öppnas skärmen `Safe Message`.
- **Beredskapskollen** (`src/components/ReadinessCheck.tsx`, data i `src/data/readiness.ts`) direkt under hälsningen: en mätare med 7 delar och "X / 7". Frågorna fälls ut vid tryck. Varje "nej" länkar till rätt modul. Svaren sparas lokalt (`readiness:{uid\|guest}`). Inga röda färger vid lågt resultat. Vid 7/7 visas länken "Du är redo – hitta din roll →" till Hitta din roll. När alla frågor är besvarade visas också "Känns det här oroande? Läs om oro för omvärlden ›".
- **Panikknappen** "Andas med mig". Den öppnar fyrkantsandningen, som startar direkt (`Self-Help Exercises` med `autostart: true`).
- Humörincheckningen, eller inloggningsrutan för gäster (`LoginPrompt`).
- Kortet "Psykisk ohälsa" med snabbval (mjuk rubrik).
- Verktygsgrupperna (`TOOL_GROUPS`, beslut 2026-12-02) och sist stödlinjerna. **Indelningen ska behållas. Nya moduler läggs i rätt grupp när de byggs.**

| # | Grupp | Stil | Undertext | Verktyg |
|---|---|---|---|---|
| 1 | AKUT HJÄLP | skarp, toppkant `dangerLine` | När det gäller – här och nu | Krisstöd & säkerhetsplan, Hjälp någon annan, Första hjälpen, HLR, Håll mig i handen, Nödkort. **Alla måste ligga i ALWAYS_FREE.** |
| 2 | Må bättre | mjuk | Små steg för ett bättre mående | Humördagbok, Självhjälpsövningar, Hantera stress, Lär dig mer |
| 3 | Relationer | mjuk | Dina närmaste, ensamhet, konflikter och beroende | Min trygga krets, Känner du dig ensam?, Hantera konflikter, Alkohol & droger, Våld i nära relationer (kan döljas) |
| 4 | HEM OCH BEREDSKAP | skarp, toppkant `accent` | Klara en vecka på egen hand | Familjens krisplan, Hemberedskap, Vatten i kris, Brand i hemmet, Bilen på vintern, Väder och natur, På vägen, Bedrägerier |
| 5 | FRILUFTSLIV | skarp, toppkant `success` | På fjället, till sjöss och på isen | Fjällsäkerhet (med fjällkartan), Gå vilse, Sjöräddning, Isvett, Allemansrätten |
| 6 | Barn och unga | mjuk | Stöd, samtal och känslor | Stöd för barn och unga, Känsloövningar, Barn i kris – för vuxna |
| 7 | ARBETE OCH LEDARSKAP | skarp, toppkant `info` | För chefer, kollegor och företagare | Hållbart ledarskap, Före och efter arbetet, Krishantering, Visselblåsning |
| 8 | TOTALFÖRSVARET | skarp, toppkant `accent` | Din roll när det gäller | Lägesbild, VMA och Hesa Fredrik, Källkritik, Totalförsvarsplikt, Hitta din roll |

Skarp stil: rubrik i `fonts.label` med versaler och spärrning, och korten får en färgad toppkant på 4 px. Mjuk stil: rubrik i `fonts.headingSoft` utan versaler och utan kant. Låsmärkningen (`TierBadge`) visas på korten som förut. Väder och natur, På vägen och Barn i kris – för vuxna fanns inte i den ursprungliga tabellen och lades i grupp 4 och 6. Grupp 8 Totalförsvaret lades till 2026-12-02 för modul 30, 31 och 35–37, så att Hem och beredskap inte blev för lång. Brand i hemmet (modul 34) ligger i grupp 4. Testerna finns i `__tests__/HomeGroups.test.tsx`.

**Skärmarna i `src/screens`.** Routnamnen står inom parentes och finns i `src/navigation/types.ts`.

| Skärm | Innehåll |
|---|---|
| Psykisk ohälsa (`Mental Health`, param `topic`) | Nav med 12 ämnen: suicidtankar, ångest, panik, depression, stress, sömn, självskada, ätstörningar, trauma, sorg, ensamhet och missbruk. Varje ämne har fällbara fördjupningsavsnitt: om, tecken, orsaker, behandling, myter, unga, anhöriga och verktyg. Där finns också när man ska söka hjälp, stödlinjer och källor (1177 och HLR-rådet). Data ligger i `src/data/conditions.ts`. |
| Humörlogg (`Mood Tracking`) | Kräver inloggning (`withAuth`). Sparas i Firestore. |
| Självhjälpsövningar (`Self-Help Exercises`, param `exercise`) | Meditation, andning, grounding och muskelavslappning. Exporterar komponenten `Steps`. |
| Självskada, Ensamhet | Information, alternativ och stödlinjer. |
| Utsatthet (`Vulnerability`, param `tab`) | Krisdel via `CrisisContent`. Trygghetsplanen kräver inloggning. |
| Missbruk (`Substance Abuse`, param `tab`) | Loggning i standardglas, loggning av sug man stått emot, veckoöversikt och fliken "När suget kommer". Loggningen kräver inloggning. |
| Konflikthantering, Stresshantering, Ledarskapsstrategier | Guider och övningar. |
| Krisresurser (`Crisis Resources`) | Stödlinjer och akut hjälp. |
| Barnstöd (`Child Support`, param `tab`) | Vänder sig till barnet. Flikarna Ring, Chatta, **Nätet** och Min plan (trygghetsplan, kräver inloggning). **Nätet**: nätmobbning, och om någon beter sig konstigt (varningstecken på mönsternivå, utan exempelrepliker) med stegen sluta svara, spara, blockera, berätta och anmäl, samt BRIS 116 111. Ett kort längst ner leder vuxna till Barn i kris – för vuxna. |
| Barn i kris – för vuxna (`Parent Support`, param `tab`) – **ALWAYS_FREE** | **Prata om kris**: grundråd, råd per ålder (3–6, 7–12, 13+) och nyheter. **Sorg och skilsmässa**: hur barn reagerar per ålder, vad som hjälper, råd vid separation och när man ska söka hjälp. **Föräldraläge**: tecken på att ett barn inte mår bra, så kan du fråga, stödlinjer (112, Föräldralinjen 020-85 20 00, BRIS vuxentelefon 0771-50 50 50, 1177, Polisen 114 14) och orosanmälan. Verktyget **Förbered samtalet** kräver Premium (`FEATURE_TIER.parentPrep`) och sparas bara lokalt (`parentPrep:{uid\|guest}`). Data i `src/data/childSupportGuides.ts`. |
| Känsloövningar, Utbildningsresurser (param `articleId`) | Artiklar och videokällor (`articles.ts`). |
| Första hjälpen, HLR (`First Aid` med param `tab`, `CPR`) | Första hjälpen har fliken **Kroppen** (`BODY_GUIDES` i `src/data/firstAid.ts`) med elva guider: stroke (AKUT), hjärtinfarkt, allergisk chock, brännskador, förgiftning (Giftinformationscentralen 010-456 67 00), nedkylning, värmeslag, huggormsbett, epileptiskt anfall, lågt blodsocker och luftvägsstopp. Varje guide har källa och ringknappar (`calls`, frågar alltid först), och vissa har en knapp till HLR (`openCpr`). Luftvägsstopp och spädbarns-HLR står bara i `cpr.ts`, så att instruktionerna inte skiljer sig åt. Steg, checklista och quiz med godkänt-gräns `PASS_RATIO` 0.8. Barn-HLR är 5 inblåsningar och sedan 15:2. Vid luftvägsstopp hos spädbarn gäller ryggslag och bröstkompressioner, inga buktryck. HLR har en **röstguide** (`CprVoiceGuide`, logik i `src/data/cprVoice.ts`). Den går igenom de första stegen, räknar trycken högt i takten 110/min, säger till om inblåsningar (vuxen 30:2, barn 5 inblåsningar och sedan 15:2, eller bara tryck) och om byte varannan minut när flera turas om. Den har knappar för hjärtstartare och för när personen andas, och den håller skärmen tänd. HLR har också delen "Hitta närmaste hjärtstartare": `NearbyAeds` söker i OpenStreetMap via Overpass (`src/data/aed.ts`), listar de närmaste med avstånd och riktning, och "Navigera dit" öppnar kartappen med gångväg. Den är märkt **under uppbyggnad**. Positionen avrundas till ca 100 m innan den skickas. Där finns också länk till Hjärtstartarregistret och sökning i kartappen. |
| Hjälp någon annan (`Help Someone`, param `tab`: `suicide`/`pfa`) – **ALWAYS_FREE** | Två flikar. **Efter en svår händelse** (`pfa`, Fas 3 #48): psykologisk första hjälp i fem steg – trygghet, lugn, samhörighet, tillit till egen förmåga och hopp (Röda Korset) – med länkar till ämnet Efter en svår händelse och Krishantering. **Tankar på självmord** (`suicide`): Så stöttar du någon med tankar på självmord: tecken, sju steg (säg vad du märkt, fråga rakt ut, lyssna, fråga om planer, akut fara: 112, hjälp hen söka hjälp, håll kontakten) med "Du kan säga" och "Undvik", egenvård och stödlinjer. Länkas från Psykisk ohälsa (navet och ämnet suicidtankar), Krisstöd (`CrisisContent`, `onHelpSomeone`) och guiden om självmordstankar i Första hjälpen. Data i `src/data/helpSomeone.ts`. |
| Nödkort (`ICE Card`) – **ALWAYS_FREE** | Namn, födelseår, blodgrupp, allergier, läkemedel, sjukdomar, övrigt och högst tre anhöriga som går att ringa. "Visa för räddningspersonal" visar kortet i helskärm med stor text. **Sparas bara på telefonen** (`iceCard:{uid\|guest}`), aldrig i Firestore. Tips om telefonens egen nödinformation, som syns på låsskärmen. Data i `src/data/iceCard.ts`. |
| Familjens krisplan (`Family Plan`) | Mötesplats nära hemmet och utanför området, vem som hämtar vilket barn (och reserv), telefonnummer, var viktiga papper finns, extranyckel, husdjur och övrigt. Sparas lokalt (`familyPlan:{uid\|guest}`) och delas som text via `Share` (`planToText`). Länkas från Hemberedskap. Data i `src/data/familyPlan.ts`, källa MCF och Krisinformation.se. |
| Väder och natur (`Natural Hazards`, param `hazard`) – **ALWAYS_FREE** | Storm, översvämning, skogsbrand, värmebölja och snöoväder, med flikarna Före, Under och Efter. Värmebölja länkar till Första hjälpen → Kroppen. Ett kort länkar till Strömavbrott. Länkar till SMHI:s varningar, Krisinformation.se och Folkhälsomyndigheten. Data i `src/data/naturalHazards.ts`. |
| På vägen (`Road Safety`, param `tab`) – **ALWAYS_FREE** | **Trafikolycka**: Stanna, Varna, Larma och Rädda, med länkar till HLR och Första hjälpen. **Viltolycka**: stanna och varna, ring 112 även om djuret är dött, märk platsen med viltolycksremsa (vid vildsvin, björn, lo och varg ca 100 m bort), rör inte djuret, var nåbar. Bilen på vintern länkar hit. Data i `src/data/roadSafety.ts`, källa Trafikverket, Polisen, NTF och Nationella Viltolycksrådet. |
| Lägesbild (`Situation`) – **ALWAYS_FREE** | Bara länkar ut med `Linking.openURL`, ingen webbvy. Officiella källor först och märkta "Officiell" (Krisinformation.se, SMHI, Trafikverket), sedan Flyg i realtid (Flightradar24, ADS-B Exchange) med `AIR_NOTE` i gul ram direkt under. `SITUATION_DISCLAIMER` längst ner. Data i `src/data/situation.ts`. Skarp stil, toppkant `accent`. |
| Hitta din roll (`Volunteering`, param `category`) – gratis | `INTRO`, flervalschips från `SKILLS` (sparas lokalt i `volunteerSkills:{uid\|guest}`, `src/data/volunteerSkills.ts`) och förslag från `suggestOrgs()` grupperade per `CATEGORIES`. Inga val = alla 25 organisationer. Kort med "Så kommer du igång", märkning "Frivillig försvarsorganisation" och "Från 18 år", och knapp till organisationens webbplats. Fjällsäkerhet länkar hit med `category: 'search'` och Sjöräddning med `'water'`; den kategorin visas först. Inga logotyper, inga påståenden om samarbete, ingen anmälan i appen. Data i `src/data/volunteering.ts`. Skarp stil, toppkant `accent`. |
| Jag är i säkerhet (`Safe Message`) – **ALWAYS_FREE** | Upp till 5 mottagare (förslag från Familjens krisplan) och valet "Ta med min position" (kartlänk, väntar högst 10 s på GPS). Sparas direkt och bara lokalt (`safeMessage:{uid\|guest}`). Knappen skickar inget själv – sms-appen öppnas med mottagare och text ifyllda (`groupSmsUrl`: Android `sms:a,b?body=`, iOS `sms:/open?addresses=a,b&body=`). Data i `src/data/safeMessage.ts`. Finns också överst i Min trygga krets (#19). |
| Brand i hemmet (`Home Fire`, param `tab`) – **ALWAYS_FREE** | Knapp för 112. **Om det brinner**: rädda–varna–larma–släck som fyra steg, rök, stekpannebrand och länk till brännskador i Första hjälpen. **Förebygg**: `FIRE_CHECKLIST` som checklista (`PrepChecklist`, `homeFire:{uid\|guest}`, öppen från början med `initiallyOpen`). **Utrymning**: familjens utrymningsplan och länk till Familjens krisplan. Hemberedskap länkar hit. Data i `src/data/homeFire.ts`. |
| VMA och Hesa Fredrik (`Warning Signals`) – **ALWAYS_FREE** | Nästa provlarm (`src/utils/testAlarm.ts`: första helgfria måndagen i mars, juni, september och december kl. 15.00, röda dagar inklusive påsken räknas fram). Ett kort per signal med mönster, när och vad du gör, och uppspelning som syntes exakt enligt `synth` (`src/utils/warningSignal.ts`, sinuston 520 Hz, volymen höjs inte). Under uppspelningen syns en gul rad "Detta är bara en uppspelning" med Stoppa, och ljudet stängs av när man lämnar skärmen. Beredskapslarmet länkar till Totalförsvarsplikt och Om kriget kommer. Hemberedskaps länk "Så låter varningssignalerna" går hit. Data i `src/data/vma.ts`. |
| Totalförsvarsplikt (`Total Defence`) – gratis | Inledning, värnplikt, civilplikt och allmän tjänsteplikt, "Är jag krigsplacerad?", länk till Hitta din roll (kategorin Totalförsvaret), länkar till Plikt- och prövningsverket och MCF, och raden om att det inte är juridisk rådgivning. Data i `src/data/totalDefence.ts`. |
| Källkritik (`Source Criticism`) – gratis | Kolla innan du delar (numrerat), varningstecken och pålitliga källor (Krisinformation.se, Sveriges Radio P4, MPF). Lägesbild länkar hit. Data i `src/data/sourceCriticism.ts`. |
| Isvett (`Ice Safety`, param `tab`) – gratis att öppna | **Isen** (grundreglerna, kärnis minst 10 cm, isens svaga punkter) och **Utrustning** (checklista, `iceSafety:{uid\|guest}`) kräver Premium (`FEATURE_TIER.iceSafety`). **Om du går igenom** och **Hjälpa någon** är alltid gratis – livräddande råd låses aldrig. Knapp för 112 och länk till nedkylning i Första hjälpen. Data i `src/data/iceSafety.ts` (Svenska Livräddningssällskapets affisch Isvett, juni 2026). |
| Allemansrätten (`Right Of Access`) – gratis | Det här får du göra, det här får du inte göra, eldning (gul kant), hundar (koppel 1 mars–20 augusti) och båt, kanot och kajak. Länkar till Krisinformation.se:s karta över eldningsförbud, SMHI:s brandriskprognoser och Naturvårdsverket. Fjällsäkerhet länkar hit. Data i `src/data/rightOfAccess.ts`. |
| Min trygga krets (`Safe Circle`) – **Premium** (`gated`) | 3–5 personer (högst 5) med knapparna Ring (frågar först) och Be om samtal, som öppnar sms-appen med "Kan du ringa mig? /Skickat från REDO" och en kartlänk om du vill. Knappen "Be hela kretsen ringa mig" när fler än en finns. Förslag från Familjens krisplan och Jag är i säkerhet, utan dubbletter. Knappen Jag är i säkerhet (`SafeButton`) ligger överst – den är fortfarande gratis på startsidan. Sparas bara lokalt (`safeCircle:{uid\|guest}`). Data i `src/data/safeCircle.ts`, som återanvänder `normalizeSafe` och `groupSmsUrl`. Mjuk stil. |
| Våld i nära relationer (`Domestic Violence`, param `tab`: `signs`/`plan`/`help`/`children`) – **ALWAYS_FREE** | Knappen **Lämna snabbt** ligger överst hela tiden och gör `navigation.reset` till startsidan, så att skärmen försvinner ur historiken. Flikarna Tecken (fysiskt, psykiskt, kontroll och pengar, digitalt), Säkerhetsplan (sex fritextfält, sparas bara lokalt i `dvPlan:{uid\|guest}`, raderas med ett tryck och följer med vid export – det står på skärmen), Hjälp (112, Kvinnofridslinjen 116 016, Stödlinjen för män, Stödlinjen för transpersoner, Brottsofferjouren, BRIS, Polisen 114 14, Välj att sluta) och Barn. **Diskret läge:** kan döljas från startsidan i Inställningar och nås då alltid via Krisstöd och säkerhetsplan (appen har ingen sökfunktion). Mjuk stil. Data i `src/data/domesticViolence.ts`. |
| Gå vilse (`Lost`, param `tab`: `adult`/`child`) – **ALWAYS_FREE** | Vuxenläget: STOP (stanna, tänk, orientera, planera), om du har gått vilse, om någon annan är försvunnen och innan du går ut. Barnläget: sex stora kort (stanna, krama ett träd, ropa och lyssna, syns, håll dig varm, du har inte gjort fel) och råd till den vuxne. Knapp för 112 (frågar först), länk till Fjällsäkerhet, Polisen och Missing People. Fjällsäkerhet länkar hit. Data i `src/data/lost.ts`. |
| Bedrägerier (`Scams`) – gratis | De gyllene reglerna, fyra sorters bedrägerier på mönsternivå (bluffsamtal, falska sms och mejl, BankID, kärleksbedrägerier) med varningstecken, och vad du gör om du har blivit lurad, med knapp för 114 14. Länkar till Källkritik, Polisen och Hallå konsument. Källkritik länkar hit. Data i `src/data/scams.ts`. |
| Vatten i kris (`Water Crisis`, param `tab`: `list`/`map`) och Vattenplats (`Water Site`, param `id`) – **ALWAYS_FREE** | Hitta vatten vid en störning i dricksvattenförsörjningen. Gul ruta med rådet om egna dunkar (3–5 l per person och dygn). Sökbar kommunväljare (alla 290 kommuner, visar antal platser), valet sparas lokalt (`waterCrisis:{uid|guest}`). "Använd min position" förklarar först och frågar sedan om behörighet; positionen finns bara i minnet och sorterar listan efter avstånd. Länkar till kommunens webbplats (om den är känd), Krisinformation.se och 113 13 (frågar först). Flikarna **Lista** (avstånd eller namn; typ, ort, "Dricksvatten: ja/nej/okänt", kostnad) och **Karta** (`WaterMap`, markörer med färg och bokstav per typ, teckenförklaring). Detaljvyn har all info, källan och **Navigera hit** (Google Maps på Android, Apple Kartor på iOS, koordinater eller adress + ort). Gul ruta för nödvattenstationer, röd ruta för tekniskt vatten. Se avsnittet *Vatten i kris* nedan. |
| Krishantering (`Crisis Management`, param `role`) | Stöd till någon annan efter en traumatisk händelse. Användaren väljer roll (medmänniska, medarbetare eller chef) och fas (direkt, första dygnen, veckorna efter, längre sikt). Varje fas har detaljerade steg, "Du kan säga" och "Undvik". Chefen får även arbetsgivarens skyldigheter (AFS 2023:2, anmälan enligt AML 3 kap. 3 a §). Gemensamma fällbara avsnitt: grunden i krisstöd, reaktioner, varningstecken, barn, egenvård och myter. Där finns också kontaktvägar och källor. Data i `src/data/crisisManagement.ts`, som bygger på Socialstyrelsen (2018), 1177 och Arbetsmiljöverket. |
| Hemberedskap (`Home Preparedness`, param `tab`) | Fem flikar i en svepbar rad. **Checklista**: tio kategorier som kan bockas av och sparas lokalt (`homePrep:{uid\|guest}`). Husdjurskategorin har papper, mediciner för en månad och vem som tar hand om djuret (Jordbruksverket). Ett kort länkar till fliken Räkna. **Räkna** (`supplyNeeds`): vuxna, barn, hundar, katter och 3, 7 eller 14 dagar ger vatten (3–5 l per person och dygn), energi (vuxen 1 800–2 800 kcal, barn 1 100–3 000 kcal per dag, Livsmedelsverket) och kontanter (1 000 kr per vuxen). **Strömavbrott** (`POWER_PHASES`, `POWER_TOPICS`): första timmen, första dygnet och flera dygn, samt värme utan el (kolmonoxid), mat, mobilen, kyl och frys och brandrisk med levande ljus. **Långvarig kris**: strömavbrott, vatten, betalningar, desinformation, oro och grannar. **Larm och krig**: Hesa Fredrik, SE-Alert, skyddsrum, utrymning, en checklista för evakueringsväskan (`EVAC_CATEGORIES`, sparas under `evacBag:{uid\|guest}`) och totalförsvarsplikt. Data i `src/data/preparedness.ts`, källa Krisinformation.se och MCF. |
| Håll mig i handen (`Walk Safe`) | Trygghetslarm för den som går ensam. En stor larmknapp startar en siren på max volym (`src/utils/siren.ts`), vibration och rösten "Larm! Polisen tillkallas", och efter 4 s öppnas telefonappen med 112 ifyllt. **Appar får inte ringa 112 helt automatiskt**, så användaren trycker på luren. Sirenen tystnar när telefonappen tar över och startar igen när användaren kommer tillbaka. Koordinaterna visas stort och kan skickas via sms. Larmet stängs av genom att hålla inne en knapp i 2 s. Skärmen hålls tänd. Data i `src/data/walkSafe.ts`. |
| Bilen på vintern (`Winter Car`, param `tab`) | Fyra flikar i en svepbar rad. **Packa bilen**: checklista med 20 saker i sex kategorier (`winterCar:{uid\|guest}`). **Om något händer**: Varna – Lämna – Larma (Trafikverket), råd när man blir stående länge (bland annat att hålla avgasröret fritt, risk för kolmonoxid) och vid olycka, samt ett gratis råd om att bli stående med elbil. **Innan du åker**: förberedelser och Transportstyrelsens regler om vinterdäck. **Elbil** (Premium, `FEATURE_TIER.winterCarEv`, `EV_SECTIONS`): räckvidd i kyla, förvärmning, laddning i kyla, starthjälp och 12-voltsbatteriet, punktering och däckbyte. Data i `src/data/winterCar.ts`. |
| Sjöräddning (`Sea Rescue`) | Ring 112 och begär sjöräddning, egen position i grader och decimalminuter, dela position via sms, MAYDAY-lathund för VHF kanal 16 och råd när någon fallit i vattnet. Data i `src/data/seaRescue.ts`, källa Sjöfartsverket. |
| Fjällsäkerhet (`Mountain Safety`, param `tab`) | Tre flikar. **Larma**: ring 112 och begär fjällräddning, egen position i SWEREF 99 TM (som rutnätet på fjällkartan, `toSweref99TM` i `location.ts`) och i grader, dela via sms, hjälptelefoner när täckning saknas, vad larmoperatören frågar, råd medan man väntar och 114 14 när det inte är akut. **Före turen**: planering och en packlista som sparas lokalt (`mountain:{uid\|guest}`). **Råd i fjällen**: väderomslag, nödbivack, rastskydd och nödlådor, nedkylning och förfrysning, vadning och laviner. Data i `src/data/mountainSafety.ts`, källa Polisen, Fjällsäkerhetsrådet (Naturvårdsverket) och STF. |
| Fjällkarta (`Trail Map`) – **prototyp** | Nås från Fjällsäkerhet. Karta med terrängskuggning och leder (röda streckade linjer från zoomnivå 11). Användarens position visas som en pil som visar färdriktningen (gps-kurs). Knapparna "Följ mig" och "Norr upp/Färdriktning" styr kartan. Positionen visas i SWEREF 99 TM. Stugor, rastskydd och hjälptelefoner följer med appen (`src/data/fjallPois.json`, 1 668 punkter). "⬇️ Spara" laddar ner området som visas så att kartan fungerar utan täckning (högst 3 000 kartrutor, ca 35–50 km i fyrkant). Sparade områden listas och kan tas bort. Skärmen hålls tänd. Logik i `src/data/trailMap.ts`. |
| Larmmodul – **DEMO** (`Alarm Center`, `Alarm Building`, `Alarm Demo`) | Prototyp att visa för en arbetsgivare. **Inte en riktig larmtjänst. Inget skickas över nätet och inget ringer 112.** Nås genom en dold väg: håll inne rubriken "Inställningar" i 2 sekunder. **Bevakningscentralen** innehåller: <br>• **Roll**: "Kommunens säkerhetschef" ser och larmar alla byggnader, "Rektor Ekbackens skola" bara skolan. Övriga byggnader är låsta och syns varken i lägesbild eller logg. <br>• **Den här telefonen**: vilka byggnader telefonen tillhör, med texten "Den här telefonen tillhör: …". <br>• **Skicka larm**: en eller flera byggnader, larmtyp (Sök skydd, Utrym, Övning, Faran över), plats, meddelande och fördröjning 0, 5 eller 10 s. Bekräftelsen lyder t.ex. "Inrymningslarm till Ekbackens skola – 46 mottagare. Skicka?". <br>• **Efter utskicket**: tillhör telefonen en larmad byggnad kommer ett fullskärmslarm med byggnad och plats. Annars händer inget, och centralen visar "Skickat till … – N mottagare (simulerat). Den här telefonen berördes inte." <br>• **Lägesbild per byggnad**: mottagare, I säkerhet och Har inte svarat, som stiger under ca 30 s (ungefär 95 % svarar). Ett tryck öppnar listan med påhittade personer, där de som inte har svarat står först. <br>• **Logg** över skickade larm. <br>**Larmskärmen** har en stor rubrik med larmtypen (INRYMNINGSLARM osv.) och visar byggnad och plats. Vid inrymning och övning: svart bakgrund, ljusstyrka 10 % och en kort vibration, samt knapparna "Sätt telefonen på ljudlöst" och "Jag är i säkerhet". Alla skärmar har en DEMO-skylt. |
| Före och efter arbetet (`Work Safety`, param `tab`) | Fliken Före har "Fem steg innan" (ett steg i taget, ett "nej" stoppar) och en checklista för pre-job briefing. Fliken Efter har post-job debriefing med fyra frågor, en avslutschecklista och en länk till Krishantering. Fliken Verktyg har STAR, trevägskommunikation, kollegakontroll, felfällor, överlämning med mera. Checklistorna sparas lokalt (`jobBrief:`, `jobDebrief:`). Data ligger i `src/data/workSafety.ts`. |
| Visselblåsare (`Whistleblower`) – **ALWAYS_FREE** (beslut 2026-12-11) | Guide om rättigheter och kanaler, plus egen dokumentation lokalt med upp till 3 bilder. **Inget skickas någonstans.** |
| Nivåer (`Upgrade`, param `tier`) | Fas 1: information om de tre nivåerna (Gratis, Premium och Företag) och vad de ger. Inga köp än. Nås från `UpgradePrompt` och Inställningar → Nivå. |
| Inställningar, Integritetspolicy | GDPR: export, radering av data och konto, samtycke. **Utseende** (`AppearancePicker`): Automatiskt efter tid (07–21, standard), Följ telefonens inställning, Alltid ljust eller Alltid mörkt. Valet sparas lokalt under nyckeln `appearance`. **Diskret läge** (`DvHiddenSwitch`): dölj Våld i nära relationer från startsidan, sparas lokalt under nyckeln `dvHidden`. |
| Login | Visas som modal. Har samtyckesrutor och "✕ Fortsätt utan konto". |

**Larmmodulen (DEMO) i `src/alarm`** – byggd för att kunna bytas mot en riktig version:
- `buildings.ts`: fem påhittade byggnader med mottagare och platser. `roles.ts`: roller och `allowedBuildingIds`/`canAlarm`.
- `backend.ts`: **den fil som byts mot en riktig server.** `AlarmBackend` och `demoBackend.send` kontrollerar rollen (kastar `NotAllowedError`), skapar lägesbilden, skriver loggen och säger vilka av byggnaderna telefonen tillhör (`phoneBuildingIds`).
- `store.ts`: roll, tillhörighet, lägesbild per byggnad (`statuses`), "I säkerhet" per larm (`selfSafe`) och logg. Roll, tillhörighet och logg sparas lokalt (`alarmDemo:role`, `alarmDemo:membership`, `alarmDemo:log`, högst 50 rader) och rensas av `clearLocalData`.
- `simulation.ts`: `createPeople` ger påhittade personer per byggnad (förnamn och initial, med frö). Ungefär 95 % svarar inom 30 s. Den egna telefonen ingår i sin byggnad.
- `types.ts`: larmtyper och larm. `alarmTexts.ts`: texter, färger och `SENDER` per larmtyp. Notisens rubrik börjar alltid med "DEMO".
- `notifier.ts`: hur larmet når telefonen. I demon är det en lokal notis via `AlarmDemoModule.kt` (`android/.../alarmdemo/`). Fördröjningen sköts i den inbyggda Android-delen, så den fungerar med låst skärm. Där finns också ljusstyrka och ljudlöst, länken `mentalhealthapp://alarm-demo?…` och `parseAlarmUrl`. **En riktig version byter `sendDemoAlarm` mot push från en server.** Utan inbyggd modul (iOS) eller utan behörighet öppnas larmskärmen direkt i appen.
- `linking.ts`: öppnar larmskärmen när man trycker på notisen (`navigationRef` i `App.tsx`). `HiddenEntry.tsx`: den dolda vägen. `DemoBadge.tsx`: DEMO-skylten.
- Behörigheter i manifestet: `POST_NOTIFICATIONS` (frågas när centralen öppnas), `ACCESS_NOTIFICATION_POLICY` (ljudlöst), `USE_FULL_SCREEN_INTENT` och `WAKE_LOCK`.
- **Tända skärmen:** en vanlig notis tänder inte skärmen. Användaren upptäckte det på en Samsung S24 Ultra 2026-11-30. Därför är notisen ett **fullskärmslarm** (`setFullScreenIntent`, kategori ALARM), som när ett samtal kommer in, och en kort wake lock väcker telefonen om fullskärmslarm inte är tillåtet.
  - Intentet har extran `alarmDemoOverLockScreen`. Då slår `MainActivity` på `setShowWhenLocked`/`setTurnScreenOn`, och larmskärmen visas ovanpå låsskärmen.
  - När larmskärmen stängs anropas `releaseLockScreen`, och låsskärmen kommer tillbaka. Resten av appen visas alltså aldrig utan upplåsning.
  - `MainActivity.onCreate` anropar `super.onCreate(null)`, eftersom react-native-screens kräver det.
  - På Android 14 och senare kan fullskärmslarm kräva tillåtelse. Centralen visar då en varning med knappen "Tillåt fullskärmslarm". **Google Play tillåter bara fullskärmslarm för väckarklockor och samtalsappar.** En riktig larmapp måste motivera det eller använda en annan lösning.

**Nivåer (`src/access`, fas 1 i `REDO_PLAN.md`)**
- `tiers.ts`: `Tier` (`free < premium < enterprise`; nivån Plus togs bort 2026-12-11 och allt den gav kräver nu Premium), `MODULE_TIER` med en nivå per route (testet jämför med skärmarna i `App.tsx`), `ALWAYS_FREE`, `INNER_GATED`, `FEATURE_TIER`, `hasAccess` och `TIER_LABEL`/`TIER_PERKS`.
- **Avvikelser från planens tabell, beslutade 2026-12-02:** Sjöräddning, Håll mig i handen och hela HLR (även röstguide och hjärtstartare) är gratis och ligger i `ALWAYS_FREE`. I Fjällsäkerhet är fliken Larma gratis, medan Före turen och Råd i fjällen kräver Premium. I Självhjälp är andning och jordning gratis, medan meditation och muskelavslappning kräver Premium.
- **Nivån Plus togs bort 2026-12-11.** REDO har bara Gratis, Premium och Företag. Allt som krävde Plus (Humördagbok, Fjällkarta, Min trygga krets, Konflikter, Ensamhet och delarna i `FEATURE_TIER`) kräver nu Premium. Visselblåsning är gratis och ligger i `ALWAYS_FREE`. Ett sparat `devTier:override` = `plus` tolkas som Premium och skrivs om (`parseStoredTier` i `EntitlementContext.tsx`).
- `EntitlementContext.tsx`: `EntitlementProvider` (inuti `AuthProvider`) och `useEntitlement()` → `{ tier, source, hasAccess, allows, canOverride, setDevTier }`. I fas 1 kommer nivån bara från `devTier:override` i AsyncStorage, och den läses bara när `__DEV__` är sant eller `ALLOW_TIER_OVERRIDE` i `src/access/testBuild.ts` är sant. Annars är nivån `free`. `StaticEntitlement` ger en fast nivå i tester.
- `App.tsx` spärrar hela skärmar där de registreras (`gated(route, Screen)`, som använder `withTier`). Humördagboken har både nivåspärr och inloggningsspärr, och nivån kontrolleras först.
- Spärrar inne i skärmar med `<RequireTier>`: Ensamhet (stödlinjerna syns alltid), Självhjälp, Fjällsäkerhet och chefsrollen i Krishantering (Premium).
- `src/components/RequireTier.tsx`: `RequireTier`, `withTier`, `UpgradePrompt` (`accent`-yta med `onAccent`-text, knappen "Se Premium" leder till `Upgrade`, och har Tillbaka när den visas som hel skärm) och `TierBadge` ("🔒 Premium").
- Startsidan märker låsta verktyg men döljer inget. Ett tryck öppnar skärmen, som då visar `UpgradePrompt`.
- `src/components/TierPicker.tsx`: väljaren "Testa nivåer" i Inställningar, som bara visas när `canOverride` är sant.
- Tester som provar spärrade delar mockar `useEntitlement` med en variabel `mockTier`, se t.ex. `__tests__/Loneliness.test.tsx`.

**Gemensamma komponenter i `src/components`**
- `HelplineList`: listar stödlinjer och frågar alltid med en Alert innan den ringer (`callHelpline`).
- `RequireAuth`: innehåller `RequireAuth`, `withAuth(Screen, reason)` och `LoginPrompt`.
- `NearbyAeds`: hjärtstartare nära användaren (se HLR ovan).
- `PrepChecklist`: checklista som sparas lokalt, med kategorier, mätare och nollställning. Används av Hemberedskap, Bilen på vintern och Fjällsäkerhet. Typerna och `prepItems` finns i `src/data/checklist.ts`.
- `CrisisContent`: en SOS-knapp som ger valen att ringa 112 eller 90101, eller sms:a upp till tre kontakter i trygghetsplanen. Visar också vårdplatser och har en länk till Krishantering (`onHelpOthers`).

## Teknikval

- **Teman och färger:** **alla färger finns i `src/theme.ts`.** Hårdkoda inga färger i skärmarna.
  - Det finns två paletter med samma färgnamn, enligt hemsidans tema (`REDO_TEMA.md`, infört 2026-12-02): "Dagberedskap" (ljust, 07:00–20:59, primär #3D4A2E) och "Nattberedskap" (mörkt, 21:00–06:59, primär #F2B544). Mörkt är **inte** standard – det ska användaren tillfrågas om innan det ändras.
  - **Former:** `radius` är `sm 4, md 6, lg 8, pill 999`. `cardShadow` ger mjuk skugga i ljust tema och en 1 px ram utan skugga i mörkt.
  - **Varumärkesfärger:** `brand = { shield: #0E5E66, letter: #F2B544 }` används bara i logotypen. R:et mot skölden har 4,08:1, vilket räcker för grafik (3:1, WCAG 1.4.11).
  - **Typsnitt** (`fonts` i `theme.ts`, filerna i `assets/fonts/`, länkade med `react-native.config.js` och `npx react-native-asset`): `display` Barlow Condensed ExtraBold (hälsningen, siffror), `heading` Barlow Condensed Bold (skarpa rubriker), `headingSoft` Barlow Condensed SemiBold (mjuka rubriker), `label` IBM Plex Mono SemiBold och `labelSoft` IBM Plex Mono Medium (etiketter med versaler). **Sätt aldrig `fontWeight` tillsammans med ett eget `fontFamily`** – Android väljer då fel fil. Stora rubriker har `maxFontSizeMultiplier={DISPLAY_MAX_SCALE}` (1,4) och `displayLineHeight`. Licenserna (OFL) ligger i `assets/custom/`.
  - **Skarp och mjuk stil** (`src/screenTone.ts`): `SHARP_SCREENS` (beredskap, friluftsliv, första hjälpen, arbete och totalförsvaret) har rubrikraden i `fonts.heading` med versaler, kortrubriker i `fonts.heading`, flikar och etiketter i `fonts.label` och en färgad toppkant på 4 px (`accent`, `success`, `dangerLine` eller `info`). `SOFT_SCREENS` (psykisk hälsa, krisstöd och barn, plus `CrisisContent`) har `fonts.headingSoft` utan versaler och **aldrig** `fonts.label` – det kontrolleras i `__tests__/ScreenTone.test.tsx`. Övriga skärmar är neutrala med systemtypsnittet. `PrepChecklist` tar `edge` för toppkanten. Nya skärmar ska läggas in i `screenTone.ts`.
  - `ThemeProvider` i `src/ThemeContext.tsx` byter tema direkt vid 07:00/21:00 med en timer (`msUntilNextSwitch`), kontrollerar igen när appen kommer tillbaka från bakgrunden (AppState) och kan följa telefonen (Appearance).
  - Stilar skrivs som `const makeStyles = (colors: Colors) => StyleSheet.create({...})` och hämtas i varje komponent med `const styles = useStyles(makeStyles)`. Stilarna sparas per tema. Färger direkt i JSX hämtas med `const { colors } = useTheme()`.
  - Statusfältets ikoner är mörka i ljust tema och ljusa i mörkt, och React Navigations tema byggs från paletten (`App.tsx`).
  - **Regler för färgerna:**
    - Text på en färgad knapp ska ha färgens on-färg (`onPrimary`, `onDanger`, `onSuccess`, `onAccent`, `onInfo`). I mörkt tema är `onPrimary` mörk.
    - Röd text heter `dangerText`. `danger` är bakgrund på SOS- och larmknappar och `dangerLine` är ramar. Rött används bara för SOS och larm. **Undantag:** rutan "Tekniskt vatten – inte dricksvatten." i Vattenplats (`dangerSoft`, ram `dangerLine`, text `dangerText`), enligt uppdraget 2026-12-09.
    - Gröna knappar använder `successBg`, och grön text `success`.
    - Gult (`accent`) används bara som yta med mörk text. Gul text heter `accentText`.
    - Färgade kort, som känslorna, använder `tintedSurface`.
    - Fasta signalfärger med vit text (`signal`) används för HLR-taktens cirkel.
  - **Avvikelser från de angivna färgerna för att klara 4,5:1:** knappar i primärfärg har mörk text i mörkt tema. SOS-knappar är #C62828 i båda teman, medan #E04848 bara används för ramar. Röd text i mörkt tema är #FF7A7A och gul text i ljust tema är #8A5A00.
  - `__tests__/Theme.test.tsx` kontrollerar alla kombinationer i `TEXT_PAIRS` mot 4,5:1 i båda teman, samt tidsgränserna.
  - **Fasta paletter med flit:** larmskärmen (inrymning är alltid mörk), Håll mig i handen (alltid mörk) och själva kartan i Fjällkartan (alltid ljus). Kartan i Vatten i kris är också alltid ljus, och markörerna har fasta färger i `waterMarker` (`theme.ts`).
- **Logotyp och appikon:** skölden (variant C i `REDO_TEMA.md`), en petrolfärgad sköld med gult R. I appen ritas den med `react-native-svg` i `RedoMark` (`src/components/RedoLogo.tsx`, samma två `path` som `assets/brand/redo-skold.svg`). **Appikonen** är skölden på en ljus ruta (#EFEBDF), från `assets/brand/redo-ikon-1024.png`. `python scripts/make-icon.py` gör allt: Androids mipmap-ikoner (fyrkantig och rund), en **adaptiv Android-ikon** (`mipmap-anydpi-v26`, förgrunden är bara skölden på 50 % av ytan, bakgrunden `@color/redo_icon_background`), iOS `AppIcon.appiconset` (utan alfakanal) och iOS startskärm (`LaunchShield.imageset` och `LaunchBackground.colorset`, använda i `LaunchScreen.storyboard`). **Fönstrets bakgrund** före första ritningen är #EFEBDF i ljust läge och #0E110D i mörkt (`res/values(-night)/colors.xml`).

- **Ramverk:** React Native 0.88.1 med React 19.3 och TypeScript. Appen är edge-to-edge, så använd inte `StatusBar backgroundColor`.
- **Navigering:** `@react-navigation/native` 7 med `@react-navigation/stack` 7, react-native-screens, safe-area-context och gesture-handler 3.5.
  - I `App.tsx` är ordningen `GestureHandlerRootView`, sedan `SafeAreaProvider`, sedan `ThemeProvider`, sedan `AuthProvider`, sedan `EntitlementProvider`, sedan `NavigationContainer`.
  - En splash-skärm visas medan `initializing` pågår.
- **Lokal lagring:** AsyncStorage v3 (`getAllKeys`, `getMany`, `removeMany`). Lokala prefix är `safetyPlan:`, `childPlan:`, `firstAidChecklist:`, `cprTest:`, `whistleNotes:`, `homePrep:`, `winterCar:`, `mountain:`, `alarmDemo:`, `jobBrief:`, `jobDebrief:`, `devTier:`, `iceCard:`, `familyPlan:`, `evacBag:`, `parentPrep:`, `readiness:`, `volunteerSkills:`, `safeMessage:`, `homeFire:`, `iceSafety:`, `safeCircle:`, `dvPlan:` och `waterCrisis:` (vald kommun i Vatten i kris – aldrig position). Fjällkartans sparade områden ligger i MapLibres egen databas och raderas inte av `clearLocalData`.
- **Backend:** Firebase JS SDK 13.4 för Auth och Firestore.
- **Position:** `@react-native-community/geolocation` 3.4. Hjälpfunktioner och `usePosition` finns i `src/utils/location.ts`. Android har `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION` och iOS har `NSLocationWhenInUseUsageDescription`. Positionen sparas aldrig.
- **Tal:** `@mhpdev/react-native-speech` 1.4 med svensk röst, se `src/utils/speech.ts`. Viktiga meddelanden avbryter annat tal, medan räkningen hoppar över ett tal hellre än att halka efter takten. **Fallgrop i paketet:** om `speak` anropas direkt efter `stop` medan Android fortfarande rapporterar att motorn talar, köas talet men startar aldrig. Därför anropas `stop` bara när något faktiskt talas, och sedan väntar koden (`waitUntilQuiet`) innan nästa tal. Flaggan för pågående tal släpps efter en tidsgräns. Om standardmotorn saknar svenska byter `prepareSwedishVoice` till Googles motor. `ensureAudible` höjer en låg mediavolym, och knappen "Testa rösten" i röstguiden visar om talmotorn startar. `@sayem314/react-native-keep-awake` 2.0 håller skärmen tänd.
- **Räkneord i röstguiden (Android):** talmotorn hinner inte säga ett ord var 0,55 s, eftersom den har en fördröjning före varje ord. Därför spelar den egna Kotlin-modulen `CountVoiceModule.kt` (registrerad i `MainApplication.kt`) in "ett"–"trettio" en gång med telefonens svenska röst via `synthesizeToFile`, till `cache/countvoice/`. Föredrar Googles motor. `src/utils/countVoice.ts` (`CountPlayer`) spelar sedan upp filerna exakt i takt med react-native-audio-api. För att rösten inte ska släpa efter klipps tystnaden före varje ord bort (`findOnset`), och nästa ord schemaläggs i förväg på ljudets klocka, `OUTPUT_LEAD_S` (0,08 s) före nästa tryck. Det sker genom att `step` körs ett slag framåt i `CprVoiceGuide`. Justera `OUTPUT_LEAD_S` om rösten ligger före eller efter. Om inspelningen inte går, och på iOS, används talsyntes. Inga inspelade röster följer med appen, vilket undviker licensproblem.
- **Karta (Fjällkartan):** `@maplibre/maplibre-react-native` 11.5 (MapLibre Native 13.6, ny arkitektur). Bakgrundskartan kommer från **OpenFreeMap** (`tiles.openfreemap.org/styles/liberty`, vektorrutor från OpenStreetMap). Den är gratis även kommersiellt, men villkoren (openfreemap.org/tos) kräver att varje nedladdning startas av användaren och är **högst 3 000 rutor och 50 MB, med högst 4 parallella anrop och ett eget User-Agent**. De två sista sätts i `android/app/.../TrailMapHttp.kt`, som anropas från `MainApplication.onCreate` och kräver `MapLibre.getInstance` först. Appen har därför MapLibre och OkHttp som egna beroenden i `app/build.gradle`. `tileCount` räknar med 512-pixelsrutor, och nedladdningen stoppas vid 50 MB. Terrängskuggningen kommer från Mapzen Terrain Tiles (AWS, terrarium) och sparas inte vid nedladdning, bara i den vanliga cachen. **Fallgropar:** `hillshade-shadow-color` och `hillshade-highlight-color` kraschar Android-delen i 11.5.1, så de är borttagna. Zoomen styrs med kamerans `zoom`-prop, eftersom `zoomTo` inte fungerar medan positionen följs. **Overpass avvisar telefonens standard-User-Agent (okhttp) med 406.** Ange alltid ett eget, som `aed.ts` gör. Overpass är också ofta överbelastad, så stugor och hjälptelefoner hämtas i förväg med `node scripts/update-fjall-pois.js`, som har reservserver och delar upp fjällkedjan. Kör skriptet inför varje säsong. APK:n växte från 89 till 134 MB med kartan, eftersom den innehåller alla processortyper.
- **Ljud:** `react-native-audio-api` 1.0 skapar sirenen med en oscillator, utan ljudfil. `react-native-volume-manager` 2.2 höjer volymen och återställer den sedan. Ljudpaketet lägger inte till någon mikrofonbehörighet.
- **Bildval:** react-native-image-picker 8.3. iOS har `NSPhotoLibraryUsageDescription` i Info.plist.
- **Tester:** Jest med `@react-native/jest-preset`. Det finns 57 sviter och 304 tester (2026-12-11).
  - Mockar för firebase, AsyncStorage, safe-area, image-picker och geolocation (fast position i Stockholm), speech, keep-awake, audio-api (paketets egen mock, finns i `transformIgnorePatterns`), volume-manager och MapLibre (kartan blir vanliga vyer, `OfflineManager` med `_reset()` och `lastProgress`) ligger i `jest.setup.js`. Mocka `fetch` med `mockReset()` i `beforeEach`.
  - Inställningen `transformIgnorePatterns` finns i `jest.config.js`.
  - Testerna använder fejkade timers och avmonterar alltid (`r.unmount()`).
  - Mock-användaren måste vara ett stabilt objekt, annars uppstår en effekt-loop.
  - Text-children ska vara template-strängar, inte arrayer.

## Vatten i kris

- **Filer:** `src/data/vattenplatser.json` (platserna), `src/data/kommuner.json` (SCB:s 290 kommuner med kod, och `webbplats` bara där adressen är kontrollerad – annars `null`), `src/data/waterCrisis.ts` (texter, sortering, `waterDirectionsUrl`), `src/screens/WaterCrisisScreen.tsx`, `src/screens/WaterSiteScreen.tsx`, `src/components/WaterMap.tsx`. Testerna finns i `__tests__/WaterCrisisData.test.ts` och `__tests__/WaterCrisis.test.tsx`.
- **Utan nät:** platserna följer med appen. Kartans bakgrund kommer från OpenFreeMap (samma `STYLE_URL` som Fjällkartan). Om kartan inte laddar (`onDidFailLoadingMap`, eller inom `MAP_LOAD_TIMEOUT_MS` = 15 s) visas listan med "Kartan kräver uppkoppling". Ingen NetInfo används.
- **Typer:** `tappstalle` (T, grön), `vattenkiosk` (K, blå), `nodvattenstation` (N, brun, planerad – bara när kommunen har aktiverat nödvatten) och `trygghetspunkt` (P, lila). `dricksvatten: null` visas som "okänt".
- **Lägga till platser:**
  1. Lägg till poster i `src/data/vattenplatser.json` (under `platser`) med alla fält: `id` (unikt, t.ex. `kiru-001`), `kommun` (stavat exakt som i `kommuner.json`), `namn`, `adress`, `ort`, `typ`, `dricksvatten` (`true`/`false`/`null`), `kostnad`, `trygghetspunkt`, `kallaUrl` (kommunens sida, `https://`), `kontrollerad` (ÅÅÅÅ-MM-DD), `anmarkning`, och `lat`/`lng` som `null`. Uppdatera `uppdaterad`.
  2. Om kommunens webbplats är kontrollerad: fyll i `webbplats` för kommunen i `kommuner.json`.
  3. Geokoda: `$env:NOMINATIM_CONTACT = "din@epost.se"; node scripts/geokoda-vattenplatser.mjs` (bash: `NOMINATIM_CONTACT=din@epost.se node scripts/geokoda-vattenplatser.mjs`). Skriptet tar bara platser utan koordinater, gör högst ett anrop per sekund, söker på namn + adress + ort + Sverige och sedan bara adress + ort, sparar efter varje träff och listar de som inte hittades. Valfritt argument: en annan JSON-fil.
  4. Kontrollera träffarna på en karta (Nominatim kan välja fel plats med samma namn) och fyll i saknade koordinater för hand.
  5. Kör `npx jest __tests__/WaterCrisisData.test.ts` – den kontrollerar fälten, typerna och att kommunen finns.
- Koordinaterna i `vattenplatser.json` är `null` tills skriptet har körts. Då är kartan tom och visar ett besked, och Navigera hit söker på adress och ort.

## Dataskydd

Principerna godkändes 2026-12-05 och gäller all ny kod och allt nytt innehåll. Var varje Firebase-tjänst lagrar data, om EU-region går att välja och hur länge data sparas står i `DATASKYDD.md` (kontrollerat 2026-12-05).

1. **Hälsodata stannar hos användaren.** En organisation (Enterprise) får aldrig se enskilda användares hälsodata eller något från den privata delen av appen. Den får bara se en anonym sammanställning med minst 5 svar (REDO_PLAN.md, princip 4). Det enda undantaget är larmdatan i avsnittet *Enterprise (organisationer)* nedan.
2. **Lokalt först.** Det som går att spara på telefonen sparas bara där – nödkortet, Min trygga krets, Jag är i säkerhet, checklistorna och planerna. Varje nytt lokalt prefix läggs i `LOCAL_PREFIXES`, så att det följer med vid export och radering.
3. **Molnet bara efter inloggning och uttryckligt samtycke.** Hälsodata i Firestore kräver samtycke enligt art. 9.2a (`recordConsent`, version `PRIVACY_VERSION`). Åldersgräns 13 år. När villkoren ändras ska `PRIVACY_VERSION` höjas, så att samtycket frågas igen.
4. **Bara ägaren kommer åt sin data.** `firestore.rules` ger bara ägaren läs- och skrivrätt under `users/{userId}/**`.
5. **Användaren bestämmer.** Export (art. 20), radering av data (art. 17), rensning av lokal data och radering av kontot ska alltid finnas och fungera för all data, även för nya moduler.
6. **Samla så lite som möjligt.** Ingen analys, ingen reklam och ingen spårning. Inga nya tjänster som tar emot personuppgifter utan beslut, och då förs de in i integritetspolicyn och `DATASKYDD.md`.
7. **Positionen skickas aldrig till REDO.** Den går bara i användarens eget sms eller samtal, efter ett aktivt val. Externa tjänster (till exempel Overpass för hjärtstartare) får bara en ungefärlig position och inget som identifierar användaren.
   Får bara ändras genom ett aktivt beslut av ägaren. Om position någonsin behövs, till exempel vid sjöräddning eller larm, krävs uttryckligt samtycke för varje tillfälle, och positionen raderas när larmet är avslutat.
8. **Appen skickar inget själv i den privata delen.** Sms och samtal öppnas i telefonens egna appar, och användaren trycker själv på skicka eller ring. I Enterprise skickas larmkvittensen till organisationen, enligt avsnittet nedan.
9. **Hälsodata bara efter aktivt val.** Till exempel i en utskrift, en delning eller en export till någon annan.
10. **Ingen hälsodata där den inte hör hemma.** Aldrig i Authentication (till exempel visningsnamnet), i pushnotiser, i loggar eller i felrapporter.
11. **EU först.** Firestore och eventuella Cloud Functions ska ligga i en EU-region. Authentication går bara att köra i USA – det ska stå i integritetspolicyn.
12. **Inga nycklar i git** (REDO_PLAN.md, princip 5).
13. **Under utvecklingen** läggs inga tredjepartstjänster, SDK:er eller API:er till som skickar data om användare eller projektet utan ägarens godkännande.

### Enterprise (organisationer)

1. **Pushnotiser innehåller aldrig personuppgifter**, bara larmtyp och organisationens namn (till exempel "INRYMNING – Skola123"). Allt annat hämtas från servern när appen öppnas.
2. **Organisationen ser bara det som behövs för larmet:** personens namn, grupp eller rum, larmstatus ("i säkerhet" eller "ej svarat") och tidpunkt, och om personen har klarat provlarmet (ja/nej och datum). Vilka behörigheter som saknas visas bara för personen själv. Organisationen kan aldrig se något från användarens privata del av appen (hemberedskap, krisplan, hälsa, psykisk hälsa).
3. **Larmloggar och kvittenser raderas automatiskt** efter en tid som organisationen väljer, standard 12 månader. Raderingen görs på servern och står i `DATASKYDD.md`.
4. **Administratörer för en organisation måste logga in med tvåstegsverifiering.**
5. **Roller:** organisationen är personuppgiftsansvarig för larmdatan och Xactcuts AB är personuppgiftsbiträde. Google (Firebase) och Apple och Google (pushnotiser) är underbiträden och listas i `DATASKYDD.md`.

## Firebase-uppsättning

- **`firebaseConfig.js`** innehåller fortfarande platshållare (`YOUR_API_KEY` osv.). Den använder `initializeAuth` med `getReactNativePersistence(AsyncStorage)` och exporterar `auth` och `db`. Typerna finns i `firebaseConfig.d.ts`.
- **`src/auth/AuthContext.tsx`** innehåller `AuthProvider` och `useAuth()`, som ger `{ user, initializing, refreshUser }`.
- **Firestore-sökvägar:**
  - `users/{uid}` är profilen och innehåller samtycke: `recordConsent` och `loadConsent`, version `PRIVACY_VERSION = '2026-11-29'`.
  - `users/{uid}/moods`
  - `users/{uid}/substanceLog`
  - `users/{uid}/safetyPlan/main` är den vuxnas plan och `users/{uid}/safetyPlan/child` är barnets plan.
- **Regler (`firestore.rules`):** bara ägaren får läsa och skriva under `users/{userId}/**`. De klistras in i konsolen under Firestore → Regler → Publicera.
- **GDPR (`src/data/userData.ts`):**
  - `exportUserData` motsvarar art. 20.
  - `deleteUserData` raderar i batch och motsvarar art. 17.
  - `clearLocalData` rensar lokal data.
  - `deleteAccount` kräver att användaren loggar in igen först.
  - Samtycket följer art. 9.2a, alltså uttryckligt samtycke för hälsodata. Åldersgräns 13 år.

## Android-bygge

- **Verktyg:**
  - JDK 17 ligger i `C:\Program Files\Microsoft\jdk-17.0.21.102-hotspot`.
  - SDK:n ligger i `%LOCALAPPDATA%\Android\Sdk`. Användarvariablerna `JAVA_HOME` och `ANDROID_HOME` är satta.
  - SDK-paket: platform-tools, android-37.0, build-tools 37.0.0 och NDK 27.1.12297006.
- **Emulator:** AVD `Pixel_8_API_36` med WHPX-acceleration.
- **APK:** kör `cd android && gradlew assembleRelease` med Gradle 9.4.1. Bygget signeras med debug-nyckeln.
  - Utdata hamnar i `android/app/build/outputs/apk/release/app-release.apk`.
  - Senaste kopian ligger i `D:\Mental\MentalHealthApp-test.apk`.
- **Behörigheter i `AndroidManifest.xml`:** INTERNET, platsbehörigheterna och VIBRATE. Utan VIBRATE kraschar appen vid `Vibration.vibrate`.
- **Emulatortest:** `adb emu geo fix 18.0649 59.33258` sätter en position. Skärmbilder tas med `adb shell screencap -p /sdcard/s.png` följt av `adb pull`. PowerShell-omdirigering förstör PNG-filen.
- **Kända fallgropar:**
  - `npm.cmd` kan hamna i fel katalog. Lösningen är en tillfällig shim-katalog med `npm.cmd`/`npx.cmd` som anropar `node npm-cli.js`.
  - Ange sdkmanager-paket med snedstreck, t.ex. `"platforms/android-37.0"`. Semikolon delas av cmd.
  - **react-native-audio-api på Windows:** paketets Gradle-uppgift `downloadPrebuiltBinaries` kör ett bash-skript som behöver `unzip`, och det saknas i Git för Windows (då saknas t.ex. `libopusfile.a` och `buildCMakeDebug` misslyckas). `postinstall` kör därför `scripts/fetch-audio-api-binaries.js`, som laddar ner arkiven, kontrollerar sha256 mot `PINNED` och packar upp med Windows `tar.exe` innan Gradle körs. Då hoppar paketets skript över dem. Kör `node scripts/fetch-audio-api-binaries.js` för hand om det behövs. **När paketet byter tagg** stoppar skriptet tills de nya kontrollsummorna har lagts in (se kommentaren i skriptet).

## Kontroller före leverans

```
npx tsc --noEmit
npx eslint .
npx jest
```

## Status

**Klart**
- **Hemsidans tema är infört 2026-12-02** (`REDO_TEMA.md`, steg 1–6): färger och former (Dagberedskap/Nattberedskap), typsnitten Barlow Condensed och IBM Plex Mono, logotypen som sköld, ny startsida (gul remsa, beredskapskollen och grupperna), skarp och mjuk stil på skärmarna, och appikon, adaptiv ikon, iOS-ikon och startskärm. Kontrollerat i emulatorn efter varje steg.
- Alla skärmar ovan är sammanslagna med de inklistrade engelska skärmarna och har svensk text.
- Öppen app med inloggning vid behov.
- Inställningar och GDPR-flöden.
- Visselblåsarguide med lokal dokumentation.
- Fördjupad del om psykisk ohälsa med originaltext och verifierade länkar till 1177.
- Android-miljön och en release-APK. Appen är klickad igenom i emulatorn: startsidan, SOS, ett ämne och "Myter och fakta".
- Stödnumren kontrollerades mot 1177:s lista 2026-11-29.
  - Tre fel rättades: Alkohollinjen heter nu Alkoholhjälpen, tjejjouren.se har lagts ned och killfragor.se går nu till killar.se.
  - Barn-HLR rättades från 30:2 till 15:2.
  - Hjälplinjen ändrades från 0202-90390 till 90 390, som 1177 anger.

- **Nivån Plus är borttagen 2026-12-11** (gren `worktree-ta-bort-plus`): bara Gratis, Premium och Företag. Allt som krävde Plus kräver Premium, Visselblåsning är gratis (ALWAYS_FREE), `TIER_PERKS.premium` är omskriven och ett sparat `plus` blir Premium. Skärmen Nivåer visar tre nivåer. 57 testsviter och 304 tester. **Inte provad i emulatorn eller på telefon.**
- **Vatten i kris är klar 2026-12-09** (gren `feature/vatten-i-kris`): startsida, lista, karta, detaljvy, kommunlista (290), geokodningsskript och tester. ALWAYS_FREE, grupp Hem och beredskap. Projektet fick sin första git-commit samma dag (`Hemsida Backup/` och `claude-input/` ignoreras). **Inte provad i emulatorn eller på telefon än.** 57 testsviter och 301 tester.
- **Fas 3, omgång 6, är klar 2026-12-05:** #40 Våld i nära relationer (ALWAYS_FREE, grupp Relationer, Lämna snabbt, diskret läge och lokal säkerhetsplan), #48 Psykologisk första hjälp (ny flik i Hjälp någon annan) och #49 Normala krisreaktioner (nytt ämne `crisisReactions`, "Efter en svår händelse"). **Kvinnofridslinjen har bytt nummer till 116 016** – rättat i `VIOLENCE_LINES` (Brottsofferjouren har också ny adress, brottsofferjouren.se). 55 testsviter och 264 tester.
- **Fas 3, omgång 5, är klar 2026-12-05:** #19 Min trygga krets (Plus, grupp Relationer), #22 Gå vilse (ALWAYS_FREE, grupp Friluftsliv) och #29 Bedrägerier (gratis, grupp Hem och beredskap). `quickPosition` exporteras nu från `SafeButton`, och Källkritik tar emot `navigation`. 54 testsviter och 258 tester.
- **Fas 3, omgång 4, är klar 2026-12-02:** #17 Utmattning (nytt ämne `exhaustion`; Stress heter nu bara Stress och länkar dit) och Sorg och förlust (ämnet `grief` utökat med olika sorters förlust, vad som hjälper och länk till barnens sorg), #20 Isvett och #21 Allemansrätten. Friluftsliv har fått Isvett och Allemansrätten. 51 testsviter och 250 tester.
- **Modul 32–37 är klara 2026-12-02** (i ordningen 32, 33, 34, 35, 36, 37): Jag är i säkerhet (knapp på startsidan och skärmen `Safe Message`), Oro för omvärlden (nytt ämne `worldWorry` i Psykisk ohälsa, länkat från beredskapskollen och Lägesbild), Brand i hemmet, VMA och Hesa Fredrik, Totalförsvarsplikt och Källkritik. Startsidan har fått gruppen Totalförsvaret. Psykisk ohälsa döljer nu tomma avsnitt, och ämnen kan ha egna avsnitt (`sections`) och ringknappar (`callButtons`). 49 testsviter och 244 tester.
- **Modul 30 Hitta din roll och modul 31 Lägesbild är klara 2026-12-02:** två nya skärmar i gruppen Hem och beredskap, länken vid 7/7 i beredskapskollen och länken "Bli frivillig räddare" i Fjällsäkerhet och Sjöräddning. 45 testsviter och 228 tester.
- **Fas 3, omgång 3, är klar 2026-12-02:** #8 Elbil i kyla (fliken Elbil i Bilen på vintern, Plus), #12 Trygg på nätet (fliken Nätet i Barnstöd) och #11, #13 och #14 i den nya skärmen Barn i kris – för vuxna (ALWAYS_FREE, bara Förbered samtalet kräver Plus). Startsidan har fått Barn i kris – för vuxna i barngruppen. Fliken Nätet, den nya skärmen och fliken Elbil är kontrollerade i emulatorn.
- **Fas 3, omgång 2, är klar 2026-12-02:** #2 Strömavbrott timme för timme, #3 Matlagerkalkylator, #4 Evakueringsväska, #5 Väder och natur, #6 Husdjur i kris (den befintliga kategorin utökad) och #7 På vägen. Gruppen *Beredskap och säkerhet* på startsidan har fått Väder och natur och På vägen. Den svepbara flikraden och kalkylatorn är kontrollerade i emulatorn.
- **Fas 3, omgång 1, är klar 2026-12-02:** #15 Hjälp någon annan, #16 Panikknapp, #9 fler avsnitt i första hjälpen, #10 Nödkort och #1 Familjens krisplan. Startsidan har fått gruppen *Beredskap och säkerhet*. Panikknappen är kontrollerad i emulatorn (andningen startar direkt). Nödkortets helskärmsvy och Familjens krisplan är bara provade i tester, inte i emulatorn.
- **Fas 1 i `REDO_PLAN.md` (nivåsystem utan köp) är klar 2026-12-02.** Kontrollerad i emulatorn med release-APK: startsidan märker Plus- och Premium-verktyg, Visselblåsning visar "Det här ingår i Premium", och när Premium valdes under Inställningar → Testa nivåer försvann märkningarna.

**Halvfärdigt**
- Nivåerna har inga riktiga köp än (fas 2). I testbygget (`ALLOW_TIER_OVERRIDE = true`) kan vem som helst välja nivå under Inställningar.
- Larmdemon kräver nu nivån Företag. Välj den under Inställningar → Testa nivåer innan demon visas.
- Firebase är inte inkopplat, eftersom `firebaseConfig.js` har platshållare. Inloggning och molnsparande fungerar därför inte på riktigt än.
- Integritetspolicyn (`src/data/privacyPolicy.ts`) är en mall med `[platshållare]` för personuppgiftsansvarig, kontakt med mera.
- APK:n är signerad med debug-nyckeln och duger bara för test, inte för Play Store.
- Inte allt är genomklickat i emulatorn, t.ex. alla fördjupningsavsnitt, stödlinjerna och HLR.
- Samtycke saknas för konton som skapades innan samtyckesrutorna fanns.
- Hjärtstartarkartan använder OpenStreetMap, där många hjärtstartare saknas. Hjärtstartarregistret har ett API, men det kräver en nyckel från HLR-rådet och licensen kan vara CC BY-NC.
- Håll mig i handen är kontrollerad i emulatorn 2026-11-30: siren och röst startar, telefonappen öppnas med 112, larmet stängs av med lång tryckning och volymen återställs. Användaren har lyssnat på sirenen och godkänt den. Kvar på en riktig telefon: hur högt sirenen låter, och att den tystnar under samtalet.
- Användaren hörde ingen röst i röstguiden på sin egen telefon 2026-11-30. Åtgärder: se Tal under Teknikval. Efter rättningen hördes rösten, men bara vartannat räkneord. Det löstes med inspelade räkneord, se ovan. Sedan låg rösten ett tryck efter, vilket löstes med `findOnset` och schemaläggning i förväg. **Användaren har kontrollerat på sin telefon 2026-11-30 att alla räkneord hörs och stämmer med räknaren, och har godkänt röstguiden.**
- Röstguiden för HLR är kontrollerad i emulatorn 2026-11-29. Googles svenska röst (`sv-SE`, inbäddad) talar, och användaren har lyssnat och godkänt den. Kvar att kontrollera på en riktig telefon: att räkningen hinner med i takten, och om rösten hörs under ett pågående 112-samtal.
- Fjällsäkerhet är kontrollerad i emulatorn 2026-11-30 med position vid Kebnekaise (N 7535921 E 647721). SWEREF-omräkningen är testad mot medelmeridianen (60° N 15° Ö ger N 6651411 E 500000). Länken till lavinprognoser.se gav 404 för automatisk hämtning och bör kontrolleras i en webbläsare.
- Fjällkartan är en prototyp, kontrollerad i emulatorn 2026-11-30 vid Storulvån. Kartan, lederna, stugorna och pilen visas, och följ-läget fungerar. Ett sparat område på 2 × 3 km (6,6 MB, mest typsnitt) fungerade med wifi och mobildata avstängda. Kvar:
  - Prova på en riktig telefon i rörelse (pilens riktning, batteri).
  - iOS är inte konfigurerat (pod install, och regler för parallella anrop och User-Agent).
  - Terrängskuggningen följer inte med när ett område sparas.
  - OSM saknar en del hjälptelefoner (87 av drygt 100).
  - Skalstocken visar engelska enheter när telefonen har engelska som språk.
- Larmmodulens demo är kontrollerad i emulatorn 2026-11-30:
  - Den dolda vägen fungerar.
  - Ett inrymningslarm med 5 s fördröjning syntes på låsskärmen, och ett tryck på notisen öppnade larmskärmen.
  - Ljusstyrkan sänktes till 0,1 och återställdes. "Ljudlöst" öppnade Stör ej-inställningen. Lägesbilden visade 21 av 21 i säkerhet.
  - Utrymning och Faran över visas med egna färger.
  - **Användaren har godkänt demon 2026-11-30.**
  - Byggnader, roller, lägesbild per byggnad och logg är kontrollerade i emulatorn 2026-11-30:
    - Larm till Björkdalens gymnasium, som telefonen inte tillhörde, gav ingen notis.
    - Larm till Ekbackens skola (Hus B, plan 2) med 5 s fördröjning tände en släckt skärm och visade larmskärmen med byggnad och plats.
    - Lägesbilden visade 44 av 46, listan sorterade de som inte har svarat först, och rektorsrollen låste de fyra andra byggnaderna.
  - Rättat 2026-11-30 efter test på Samsung S24 Ultra, där skärmen inte tändes. Notisen är nu ett fullskärmslarm. I emulatorn tändes en släckt och låst skärm av sig själv, och larmskärmen visades över låsskärmen. När den stängdes kom låsskärmen tillbaka. Användaren har provat på sin Samsung och bedömt att demon fungerar tillräckligt bra 2026-11-30.
  - Kvar: prova på en riktig telefon. iOS saknar notis och ljudlöst. Notisens rubrik kan kortas av ("DEMO – Inrymnings…") när den visas ihopfälld bredvid avsändare och tid.
- Sjöräddning och hjärtstartarkartan är inte provade i emulatorn eller på en riktig telefon.

## Nästa steg

1. Skapa ett Firebase-projekt och fyll i `firebaseConfig.js`. **Firestore-regionen är beslutad: `eur3`** (flera datacenter i Europa: Belgien och Nederländerna, med ett vittne i Finland). Den är vald av driftsäkerhetsskäl, eftersom REDO är ett larmsystem. Platsen går inte att ändra efteråt (se `DATASKYDD.md`). Eventuella Cloud Functions läggs i `europe-west1`, som hör ihop med `eur3`. Publicera `firestore.rules`. Aktivera e-post- och lösenordsinloggning.
2. Fyll i integritetspolicyn och gör en **konsekvensbedömning (DPIA)**, eftersom appen hanterar hälsodata. Utgå från `DATASKYDD.md` – bland annat att Authentication bara körs i USA (överföring under EU-U.S. Data Privacy Framework).
3. Låt någon med **klinisk kunskap granska** texterna om psykisk ohälsa, och någon med **medicinsk kunskap granska** HLR och första hjälpen.
4. Kontrollera stödnummer och länkar **regelbundet** mot 1177. De ändras.
5. Skapa en riktig release-nyckel för signering inför publicering.
6. Lös samtyckesflödet för befintliga konton.
7. Kontakta HLR-rådet om API-nyckel och villkor för Hjärtstartarregistret, och byt sedan källa i `src/data/aed.ts`.
8. Låt någon med kunskap om krisstöd och arbetsrätt granska `src/data/crisisManagement.ts`.
9. Kontrollera `src/data/preparedness.ts` och `src/data/winterCar.ts` mot Krisinformation.se och MCF minst en gång om året. MSB heter numera Myndigheten för civilt försvar (MCF, mcf.se).
10. Låt räddningstjänsten eller någon motsvarande granska råden om kolmonoxid i `winterCar.ts`. Där hittades ingen myndighetskälla.
11. Låt någon med kunskap om sjöräddning granska `src/data/seaRescue.ts`. Uppdatera också integritetsetiketterna i App Store och Play, eftersom en ungefärlig position skickas till Overpass.
12. Låt fjällräddningen eller Fjällsäkerhetsrådet granska `src/data/mountainSafety.ts`, och någon med medicinsk kunskap granska råden om nedkylning och förfrysning. Kontrollera texterna och länkarna inför varje säsong.
13. Fjällkartan: bestäm om prototypen ska bli en riktig funktion. Kontakta i så fall OpenFreeMap (info@openfreemap.org) om förväntad mängd nedladdningar, eller driv egna kartrutor (t.ex. en PMTiles-fil för fjällen). Lägg till höjdkurvor och spara terrängskuggningen offline. Kontrollera också om Lantmäteriets öppna data går att använda.
14. Larmmodulen: inför en riktig version behövs push via server (t.ex. FCM/APNs) med bekräftade leveranser, inloggning för centralen, riktiga svar i lägesbilden och en reservkanal (sms) när push inte når fram. Texterna och rutinerna ska tas fram med arbetsgivarens säkerhetsansvariga. Ta också ställning till kritiska notiser, som går igenom Stör ej (Android: kanal med `setBypassDnd`, iOS: Critical Alerts, som kräver tillstånd från Apple).
15. **Innan publicering:** kontrollera namnet REDO och sköldmärket mot varumärkesregistret hos PRV och EUIPO. Skölden saknar med flit krona och riksvapen. Inga logotyper eller färger som kan förväxlas med Försvarsmakten eller MCF. Bygg också iOS-versionen i Xcode en gång och kontrollera appikonen och startskärmen – de är gjorda utan Xcode och inte provade.
16. **Inför publicering:** sätt `ALLOW_TIER_OVERRIDE` till `false` i `src/access/testBuild.ts`. Annars kan alla låsa upp alla nivåer.
17. Lägg `firebaseConfig.js` i `.gitignore` (grundprincip 5 i `REDO_PLAN.md`). Den är inte ignorerad i dag.
18. Fas 2 i `REDO_PLAN.md`: riktiga köp med RevenueCat. Bestäm också priserna (`[PRIS]` i planen). **Väntar** tills appen är redo för butikerna (beslut 2026-12-02).
19. GRANSKA (läkare eller sjuksköterska): de elva guiderna i fliken Kroppen (`BODY_GUIDES` i `src/data/firstAid.ts`), särskilt när man ska ringa 112 och råden om epilepsi och huggorm.
20. GRANSKA (klinisk kompetens, psykiatri eller suicidprevention): `src/data/helpSomeone.ts`, särskilt formuleringarna i "Du kan säga".
21. Kontrollera stegen till telefonens nödinformation i `src/data/iceCard.ts` (`PHONE_TIPS`) på några vanliga telefoner, t.ex. Samsung och Pixel. Menynamnen skiljer sig åt.
22. GRANSKA (räddningstjänsten): `src/data/naturalHazards.ts`, särskilt råden om översvämning och skogsbrand. Råden om el i vattenfyllda källare och att inte köra genom vatten bygger på allmän säkerhetskunskap.
23. Kontrollera `POWER_PHASES` och `POWER_TOPICS` (strömavbrott) och kalkylatorns energivärden i `src/data/preparedness.ts` mot Krisinformation.se och Livsmedelsverket minst en gång om året.
24. GRANSKA (barnpsykolog eller kurator, t.ex. BRIS, Rädda Barnen eller elevhälsan): `src/data/childSupportGuides.ts`, särskilt åldersråden och fliken Nätet. MCF hade inget eget material om att prata med barn – råden bygger på 1177, Rädda Barnen, Krisinformation.se och UNRIC.
25. GRANSKA (motorkunnig, t.ex. bilprovning eller vägassistans): `EV_SECTIONS` i `src/data/winterCar.ts`. Myndigheterna har inga samlade råd om elbil i kyla, så råden bygger på tillverkarnas instruktionsböcker och motorpress.
26. Kontrollera stödlinjerna i `PARENT_LINES` (Föräldralinjen 020-85 20 00, BRIS vuxentelefon 0771-50 50 50) och deras öppettider minst en gång om året.
27. GRANSKA innan publicering: öppna varje länk i `src/data/volunteering.ts` och `src/data/situation.ts`. Särskilt SRD (källan är från 2021), FPF:s och Svenska Försvarsutbildningsförbundets adresser, och Fjällräddningen, som bara länkar till polisen.se – byt till sidan "Att bli fjällräddare". Använd inga logotyper från organisationerna utan skriftligt tillstånd.
28. GRANSKA (psykolog eller sjuksköterska): `src/data/worldWorry.ts` (Oro för omvärlden).
29. GRANSKA (MCF eller Brandskyddsföreningen): `src/data/homeFire.ts`.
30. GRANSKA: `src/data/vma.ts` mot MCF:s sida om VMA, och tonhöjden i `src/utils/warningSignal.ts` (520 Hz är ett eget val – datafilen anger bara tiderna). Byt till MCF:s officiella ljudfiler om licensen tillåter det. Kontrollera `nextTestAlarm` mot MCF:s besked om provlarmsdatum varje år.
31. GRANSKA: `src/data/totalDefence.ts` mot pliktverket.se och mcf.se, och `src/data/sourceCriticism.ts` mot mpf.se.
32. Prova Jag är i säkerhet på en riktig iPhone: att `sms:/open?addresses=` fyller i flera mottagare. På Android är det provat i emulatorn.
33. Fråga användaren innan mörkt tema blir standard (`REDO_TEMA.md`). I dag följer temat klockan.
34. Skölden har låg kontrast mot den mörka bakgrunden (2,55:1). Överväg en ljus kontur kring skölden i mörkt tema om den syns för dåligt.
35. Krishantering har skarp stil eftersom den hör till Arbete och ledarskap. Innehållet handlar om stöd efter traumatiska händelser – överväg mjuk stil.
36. GRANSKA (klinisk kompetens): ämnena Utmattning och Sorg och förlust i `src/data/conditions.ts`. 1177:s sida om sorg finns inte längre (404) – underlaget är 1177:s sidor om utmattningssyndrom och kris.
37. GRANSKA (Svenska Livräddningssällskapet): `src/data/iceSafety.ts`. Köldchocken, att rulla bort från hålet och att snöis bär sämre står inte på affischen utan bygger på allmän livräddningskunskap. Skridskonätet gick inte att nå.
38. Kontrollera `src/data/rightOfAccess.ts` mot Naturvårdsverket inför varje säsong.
39. GRANSKA (Polisen eller fjällräddningen, Missing People Sweden): `src/data/lost.ts`. Råden om batteri och värme och barnkortet "Du har inte gjort fel" bygger på allmän friluftskunskap och Hug-a-Tree, inte på en svensk myndighet.
40. GRANSKA (Polisen eller en bank): `src/data/scams.ts`. Svenska Bankföreningens sida om bedrägerier gav 404 – underlaget är Polisen och bankernas egna säkerhetssidor.
41. Testa Min trygga krets på en riktig telefon: sms till flera mottagare på iPhone (samma som punkt 32 för Jag är i säkerhet).
42. GRANSKA (dataskydd): `DATASKYDD.md` och principerna under Dataskydd. Läs också Google Cloud-villkoren för Firestore, Authentication och Functions – där står hur länge Firestore-data sparas efter radering, vilket Firebases egna sidor inte anger. Kontrollera `DATASKYDD.md` igen före publicering.
43. Enterprise, innan larmet byggs på riktigt: automatisk radering av larmloggar på servern (Firestore TTL-policy eller en schemalagd funktion i `europe-west1`), tvåstegsverifiering för administratörer (kontrollera vad Firebase Authentication kräver för det), samtycke per tillfälle om position behövs, och personuppgiftsbiträdesavtal (DPA) med varje organisation. GRANSKA: Apples villkor för pushnotiser (APNs) är inte kontrollerade – se Underbiträden i `DATASKYDD.md`.
44. **Larmleverans – Android och iPhone** (innan Enterprise-larmet byggs på riktigt).
   - **Android:**
     - Larmljudet spelas upp som larm (`USAGE_ALARM`), så att det hörs även när telefonen står på ljudlös.
     - En egen notiskanal för larm med högsta prioritet. Användaren får frågan om att ge appen behörighet att gå igenom Stör ej (`ACCESS_NOTIFICATION_POLICY`).
     - Helskärmslarm med `USE_FULL_SCREEN_INTENT`. Fyll i deklarationen i Play Console (Övervaka och förbättra → Appinnehåll) och beskriv larmet som en kärnfunktion i Enterprise. Kontrollera alltid `canUseFullScreenIntent()`. Om behörigheten saknas: led användaren till inställningen. Säger hen nej, fall tillbaka på en vanlig notis med hög prioritet.
     - Led användaren till att stänga av batterioptimering för REDO. Instruktionerna anpassas för Samsung, Xiaomi och andra tillverkare som stoppar appar i bakgrunden.
   - **iPhone:**
     - Critical Alerts (`com.apple.developer.usernotifications.critical-alerts`) när Apple har godkänt ansökan, som skickades in i december 2026. Be om behörigheten `.criticalAlert` först efter vanliga notiser, och bara användare som är kopplade till en organisation.
     - Fram till godkännandet används notiser med nivån `timeSensitive`. De går igenom fokusläge men inte ljudlöst läge.
     - Helskärm går inte för pushlarm på iPhone. Notisen öppnar larmskärmen i appen när användaren trycker.
   - **Båda:**
     - Larmtypen styr beteendet. **Inrymning:** vibration och helskärm, men kort eller inget ljud, så att ingen avslöjas. **Utrymning och brand:** högt ljud som går före allt annat. **Faran över:** en vanlig notis med ljud.
     - Ett introduktionssteg för Enterprise-användare som går igenom alla behörigheter. Där finns knappen **"Testa larmet"**, som skickar ett provlarm till den egna telefonen och visar vad som fungerar och vad som saknas.
     - Organisationens administratör ser vilka i personalen som har klarat provlarmet (ja/nej och datum, se Enterprise-princip 2).
     - Pushnotisen innehåller bara larmtyp och organisationens namn (Enterprise-princip 1).
45. GRANSKA (sakkunnig, klinisk och juridisk – till exempel Kvinnofridslinjen/NCK eller en kvinnojour): `src/data/domesticViolence.ts`, särskilt säkerhetsplanens rubriker. Prova också på en riktig telefon vad som syns i appväxlaren efter Lämna snabbt – den kan visa den senaste skärmen.
46. GRANSKA (krisstöd, till exempel Röda Korset): psykologisk första hjälp i `src/data/helpSomeone.ts`. Underlaget är Röda Korsets material för frivilliga, inte en offentlig sida.
47. GRANSKA (klinisk kompetens): ämnet Efter en svår händelse (`crisisReactions`) i `src/data/conditions.ts`.
48. Kontrollera alla stödlinjenummer i `src/data/support.ts` och `domesticViolence.ts` före publicering – Kvinnofridslinjens nummer hade ändrats utan att vi märkte det.
49. Fas 3, nästa omgång: förslagsvis #42–45 som utökningar i Hemberedskap (vatten och hygien, mat och värme utan el, skyddsrum, läkemedel och hjälpmedel), eller #38 Säsongspåminnelser.
50. Vatten i kris: kör `scripts/geokoda-vattenplatser.mjs` och kontrollera koordinaterna på en karta. Prova sedan i emulatorn: kommunväljaren, positionen, kartan med och utan nät, och Navigera hit på Android och iPhone.
51. GRANSKA: öppna varje `kallaUrl` i `src/data/vattenplatser.json` före publicering. Munkfors lista över nödvattenstationer är från 2017, och Torsbys källa är visitvarmland.com, inte kommunen. Kontrollera också 113 13 och rådet om 3–5 liter mot Krisinformation.se.
52. Vatten i kris: fyll på med fler kommuner och kontrollerade webbadresser i `src/data/kommuner.json` (i dag bara Östhammar, Munkfors, Stenungsund och Karlshamn). Överväg att låta "nej" på vattenfrågan i Beredskapskollen länka hit.
