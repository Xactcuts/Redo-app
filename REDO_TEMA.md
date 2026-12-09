# REDO – nytt tema: "Totalförsvaret börjar hemma"

> Till Claude Code: läs `CLAUDE.md` först. Det här är ett **byte av tema**, inte av funktioner. Hemsidan getredo.app har redan fått det här utseendet, och appen ska kännas som samma produkt.
> Följ reglerna i CLAUDE.md: alla färger finns i `src/theme.ts`, `makeStyles`/`useStyles`, kontrasttesterna och rött bara för SOS och larm.
> Visa först vilka filer du tänker ändra, och vänta på mitt ok. Kör `npx tsc --noEmit`, `npx eslint .` och `npx jest` efteråt och uppdatera CLAUDE.md.

## Känslan

Det ska kännas allvarligt, samlat och fältmässigt, som att vara en del av Sveriges beredskap. **Skrämmande eller militäriskt** ska det däremot inte vara. Appen används också av människor med ångest och självmordstankar.

- **Beredskap, friluftsliv, första hjälpen, arbete:** full "skarp" stil. Rubriker i Barlow Condensed med VERSALER, etiketter i IBM Plex Mono med versaler och spärrning, raka hörn.
- **Psykisk hälsa, krisstöd, säkerhetsplan, barn och unga, känsloövningar:** samma färger, men **inga versaler och inga mono-etiketter i rubrikerna**. Använd Barlow Condensed med vanlig skiftläge, eller systemtypsnittet. Tonen ska vara varm. Inga "UPPDRAG"-etiketter här.
- Använd inga logotyper, emblem eller myndighetsfärger som kan förväxlas med Försvarsmakten eller MCF.

## 1. Färger – ersätt värdena i `lightColors` och `darkColors`

Nycklarna är desamma, bara värdena ändras. Alla par i `TEXT_PAIRS` och känslokorten (`tintedSurface`) är kontrollerade och klarar 4,5:1 i båda teman. `danger` (#C62828) och mörkt temas `dangerLine` (#E04848) är oförändrade, så `Theme.test.tsx` gäller fortfarande.

| Nyckel | Ljust – "Dagberedskap" | Mörkt – "Nattberedskap" |
|---|---|---|
| background | `#EFEBDF` | `#0E110D` |
| surface | `#FAF8F1` | `#171C14` |
| surfaceAlt | `#E6E1D2` | `#12160F` |
| border | `#D6D0BE` | `#2E3628` |
| text | `#14180F` | `#E9E4D4` |
| muted | `#4F5546` | `#ABA694` |
| primary | `#3D4A2E` (fältgrön) | `#F2B544` (signalgul) |
| primaryPressed | `#2E3922` | `#D99E2E` |
| primarySoft | `#DFE3D2` | `#2A2717` |
| onPrimary | `#FFFFFF` | `#14180F` |
| accent | `#F2B544` | `#F2B544` |
| accentSoft | `#F7E3B8` | `#3A3222` |
| onAccent | `#14180F` | `#14180F` |
| accentText | `#7A5000` | `#F2B544` |
| danger | `#C62828` | `#C62828` |
| onDanger | `#FFFFFF` | `#FFFFFF` |
| dangerText | `#B3261E` | `#FF8A80` |
| dangerSoft | `#F6DEDB` | `#3A2229` |
| dangerLine | `#C62828` | `#E04848` |
| success | `#2F6B2F` | `#8FCB76` |
| successBg | `#2F6B2F` | `#2F6B2F` |
| onSuccess | `#FFFFFF` | `#FFFFFF` |
| successSoft | `#DDEBD6` | `#1E2A17` |
| info | `#2B4C9A` | `#9DB4FF` |
| onInfo | `#FFFFFF` | `#0E110D` |
| infoSoft | `#DEE5F5` | `#1C2235` |
| scrim | `rgba(14, 17, 13, 0.5)` | `rgba(0, 0, 0, 0.6)` |
| shadow | `#14180F` | `#000000` |

- Byt namnet "Nordisk gryning" mot **"Dagberedskap"** i kommentarer och i `APPEARANCE_OPTIONS`. "Nattberedskap" behåller sitt namn.
- **Ny logotyp: skölden (variant C).** Ett petrolfärgat sköldmärke (`#0E5E66`) med ett gult R (`#F2B544`). Den gula pricken försvinner. Lägg in konstanten `brand = { shield: '#0E5E66', letter: '#F2B544' }` i `theme.ts`. Se avsnitt 6 för filer och genomförande.
- Mörkt tema kan bli standard ("Alltid mörkt") för den skarpa känslan. **Fråga mig först** innan du ändrar standardinställningen.

## 2. Typsnitt

Filerna ligger redan i `assets/fonts/`. Båda typsnitten har licensen SIL Open Font License, som tillåter användning i appar, och licensfilerna ligger bredvid.

- `BarlowCondensed-SemiBold.ttf`, `BarlowCondensed-Bold.ttf`, `BarlowCondensed-ExtraBold.ttf`
- `IBMPlexMono-Medium.ttf`, `IBMPlexMono-SemiBold.ttf`

Gör så här:
1. Skapa `react-native.config.js` med `assets: ['./assets/fonts']` och kör `npx react-native-asset`. Det kopierar filerna till `android/app/src/main/assets/fonts` och lägger dem i iOS `Info.plist` (`UIAppFonts`).
2. Filnamnen är lika med PostScript-namnen, så samma `fontFamily` fungerar på både Android och iOS.
3. Lägg till i `theme.ts`:
   ```ts
   export const fonts = {
     display: 'BarlowCondensed-ExtraBold',   // stora rubriker
     heading: 'BarlowCondensed-Bold',        // kort- och sektionsrubriker
     headingSoft: 'BarlowCondensed-SemiBold',// rubriker i psykisk hälsa (ingen versal)
     label: 'IBMPlexMono-SemiBold',          // små etiketter: "UPPDRAG 01", "GRATIS"
     labelSoft: 'IBMPlexMono-Medium',
   };
   ```
   Brödtexten fortsätter med systemtypsnittet, eftersom det är mest lättläst och skalar med telefonens textstorlek.
4. Kontrollera att `allowFontScaling` fungerar med de nya typsnitten. Rubriker får skala, men sätt `maxFontSizeMultiplier` ungefär 1.4 på `display`, så att de inte spräcker layouten.
5. Kontrollera att å, ä och ö ritas rätt, och att prickarna inte krockar. Barlow Condensed behöver `lineHeight` cirka 1,05 × fontSize i stora rubriker.

## 3. Former och mått

- `radius`: `{ sm: 4, md: 6, lg: 8, pill: 999 }` ger rakare och mer fältmässiga hörn. `pill` behålls för chips och SOS-knappen.
- `cardShadow`: ta bort skuggan i mörkt tema och använd `border` i stället, med 1 px ram.
- Kort i beredskapsdelarna får en **4 px färgad toppkant**, som på hemsidan. Använd `accent` för hem och beredskap, `success` för friluftsliv, `dangerLine` för första hjälpen och HLR, och `info` för arbete och ledarskap.

## 4. Startsidan (`HomeScreen.tsx`)

- **Överst:** en tunn gul remsa (`accent` med `onAccent`, mono-typsnitt) med texten `TOTALFÖRSVARET BÖRJAR HEMMA`. Den ska bara synas på startsidan.
- **Hälsningen:** behåll "God morgon, namn", men i `fonts.display`.
- **Ny "Beredskapsnivå"-ruta** under hälsningen: de 7 frågorna från hemsidans beredskapskoll (se nedan). Svaren sparas lokalt (`readiness:` i `LOCAL_PREFIXES`) och visas som en mätare med 7 delar och "X / 7". Varje "nej" länkar till rätt modul.
- **Grupprubriker** i `fonts.label` med versaler och spärrning, till exempel `AKUT HJÄLP`. Undantagen är **Må bättre**, **Relationer** och **Barn och unga**, som får `fonts.headingSoft` utan versaler.
- **SOS-knappen** är oförändrad: röd, rund och alltid synlig.

Beredskapskollens frågor och vart ett "nej" leder:

| # | Fråga | "Nej" leder till |
|---|---|---|
| 1 | Har du dricksvatten hemma för en vecka – minst 3 liter per person och dygn? | Home Preparedness (`list`) |
| 2 | Har du mat som går att äta utan el i en vecka? | Home Preparedness (`list`) |
| 3 | Kan du hålla värmen hemma om strömmen går? | Home Preparedness (`long`) |
| 4 | Har du en radio som går på batteri, vev eller solcell? | Home Preparedness (`list`) |
| 5 | Har du kontanter och mer än ett sätt att betala? | Home Preparedness (`long`) |
| 6 | Kan du ge HLR till en vuxen? | CPR |
| 7 | Vet din familj var ni ska mötas om mobilnätet ligger nere? | Family Plan (om den finns), annars Home Preparedness |

Text vid resultat: 7 = "Starkt. Du är redo – hjälp nu någon i din närhet att bli det också." 4–6 = "En bra grund, men det finns luckor. Vi tar dem en i taget." 0–3 = "Du är inte ensam – de flesta har luckor. Börja med vatten och en plan." Ingen röd färg och inga varningsord vid lågt resultat. Använd `accentText` eller `muted`.

## 5. Övriga skärmar

- Alla skärmrubriker i beredskap, friluftsliv, första hjälpen och arbete ska använda `fonts.heading` med versaler.
- Sektionsetiketter, som flikar, "Steg 1" och "Checklista", ska använda `fonts.label`.
- **Skärmarna för psykisk hälsa och krisstöd** (`MentalHealth`, `Vulnerability`, `SelfHarm`, `CrisisResources`, `Loneliness`, `ChildSupport`, `EmotionExercises`, `SelfHelpExercises`, `StressManagement`, `MoodTracking`) använder `fonts.headingSoft` utan versaler och inga mono-etiketter. Behåll texterna exakt som de är.
- Fasta paletter med flit, som larmskärmen, Håll mig i handen och fjällkartan, ska inte ändras.

## 6. Logotyp, appikon och splash – skölden (variant C)

Filerna ligger i `assets/brand/`:
- `redo-skold.svg` är bara skölden med R:et som konturer, så att den inte är beroende av typsnitt. Viewbox 128×148.
- `redo-ikon.svg` och `redo-ikon-1024.png` är appikonen: skölden på en ljus ruta (`#EFEBDF`). PNG-filen används i App Store och Google Play.

Gör så här:
1. **`RedoLogo.tsx`:** byt R-rutan med gul prick mot skölden. Rita den med `react-native-svg` (lägg till beroendet), med samma två `path` som i `redo-skold.svg`. `RedoMark` ska ta emot `size` som höjd, och bredden blir `size * 128/148`. `accessibilityLabel` ska vara oförändrad.
2. **`scripts/make-icon.py`:** rita den nya ikonen. Det enklaste är att utgå från `redo-ikon-1024.png` och skala ner den till alla mipmap-storlekar, eller att rendera `redo-ikon.svg`. Gör också en **adaptiv Android-ikon**: förgrunden är skölden, högst 66 % av ytan, och bakgrunden är `#EFEBDF`. Gör även **iOS AppIcon.appiconset** (punkt 15 i CLAUDE.md, Nästa steg).
3. Fönsterbakgrunden före första ritningen (`res/values(-night)/colors.xml`) ska bli `#EFEBDF` i ljust tema och `#0E110D` i mörkt.
4. Uppdatera beskrivningen av appikonen i CLAUDE.md, så att det står att det är en petrolfärgad sköld med gult R på ljus ruta.
5. **Innan publicering:** kontrollera namnet REDO och sköldmärket mot varumärkesregistret hos PRV och EUIPO. Skölden saknar medvetet krona och riksvapen, så den liknar inte en officiell symbol.

## 7. Tester

- `Theme.test.tsx` ska gå igenom oförändrat med de nya värdena.
- Lägg till ett test för att varje fråga i beredskapskollen leder till en skärm som finns i `RootStackParamList`.
- Lägg till ett test för att skärmarna i psykisk hälsa inte använder `fonts.label`, så att den mjuka tonen hålls.
