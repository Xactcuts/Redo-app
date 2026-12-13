// Vatten och hygien utan rinnande vatten (REDO_PLAN.md modul 42, fliken "Vatten och hygien" i Hemberedskap).
//
// Underlag (kontrollerat 2026-12-13):
// - Livsmedelsverket, "Dricksvatten i dunk" (granskad 2026-05-08): 3–5 liter per person och dygn, rena dunkar
//   gjorda för dricksvatten, mörkt och svalt, kontrollera en eller ett par gånger per år, rengöring av dunken,
//   lagrat vatten behöver inte kokas utom vid kraftigt nedsatt immunförsvar.
// - Livsmedelsverket, "När du måste koka dricksvattnet" (granskad 2026-12-02): koka tills det bubblar kraftigt,
//   ett uppkok räcker, vad kokt och okokt vatten kan användas till.
// - Livsmedelsverket, "Vattenbrist – spara vatten" (granskad 2026-08-31): större behov i värme, spara vatten.
// - MCF, "Tillgång till vatten i kris" (granskad 2026-10-01): koka vatten från sjöar och vattendrag och smält snö,
//   reningstabletter och filter tar inte bort kemiska föroreningar, kommunens vattentankar, egen brunn, frys PET-flaskor.
// - MCF, "Hygien, tvätt och toalett" (granskad 2026-07-15): nödtoalett, fempunktstvätt, handtvätt av kläder.
// - Krisinformation.se, "Hemberedskap" (uppdaterad 2026-12-12) och "Så förbereder du dig för strömavbrott"
//   (uppdaterad 2026-10-23): toalett och hygien, fyll kärl om strömavbrottet varar mer än en timme.
// Inte med, eftersom ingen myndighetskälla hittades: vatten ur varmvattenberedaren eller toalettcisternen,
// en kokningstid i minuter och dosering av reningstabletter.
// GRANSKA: Livsmedelsverket eller kommunens VA-ansvariga.

export type PrepSection = { emoji: string; title: string; points: string[] };

export const WATER_INTRO =
  'Vattnet i kranen kan bli otjänligt eller ta slut, till exempel vid ett längre strömavbrott. Med eget vatten och en nödtoalett klarar ni er mycket längre.';

export const WATER_SECTIONS: PrepSection[] = [
  {
    emoji: '💧',
    title: 'Hur mycket vatten?',
    points: [
      'Räkna med 3–5 liter per person och dygn till dryck, mat och enkel hygien.',
      'I värme och vid mycket rörelse går det åt mer. Glöm inte husdjuren.',
      'Varar ett strömavbrott mer än en timme: fyll ett par liter per person i kärl från kranen medan det fortfarande kommer vatten.',
    ],
  },
  {
    emoji: '🫙',
    title: 'Förvara vatten',
    points: [
      'Använd rena dunkar eller flaskor som är gjorda för dricksvatten, och fyll med kranvatten. Köpt flaskvatten går också bra.',
      'Förvara vattnet mörkt och så svalt som möjligt.',
      'Vattnet håller i flera månader. Titta, lukta och smaka en eller ett par gånger per år, och byt vid behov. Det gamla vattnet kan du vattna med.',
      'Skölj och skaka dunken med rent vatten när du byter. Diskmedel går bra om du sköljer noga.',
      'PET-flaskor i frysen blir både kylklampar och reservvatten. Fyll dem inte helt – de spricker när vattnet fryser.',
    ],
  },
  {
    emoji: '♨️',
    title: 'Koka och rena vatten',
    points: [
      'Koka vattnet tills det bubblar kraftigt. Ett uppkok räcker. Häll det i en ren kanna och låt det svalna.',
      'Koka alltid vatten från sjöar och vattendrag, och smält snö eller is. Hämta helst rinnande vatten eller en bit ut från stranden.',
      'Reningstabletter och filter tar bort mikroorganismer, men inte kemiska föroreningar.',
      'Lagrat vatten i dunk behöver inte kokas. Har du kraftigt nedsatt immunförsvar: koka det eller drick köpt flaskvatten.',
      'Säger kommunen att vattnet ska kokas: använd kokt vatten till dryck, mat som inte kokas, is, kaffe och tandborstning. Okokt går bra till disk, tvätt, dusch och toalett.',
    ],
  },
  {
    emoji: '🚰',
    title: 'Hämta vatten',
    points: [
      'Kommunen kan ställa ut vattentankar. Räkna med att mängden per person är begränsad, och ta med egna rena dunkar.',
      'Har du egen brunn: planera hur du får upp vatten utan el, till exempel med hink, handpump eller reservelverk.',
    ],
  },
  {
    emoji: '🚽',
    title: 'Nödtoalett',
    points: [
      'Spola inte när vattnet är borta – avloppet kan snabbt täppas till, särskilt i flerbostadshus.',
      'Kiss: kissa i toaletten och lägg pappret i en hink med tätt lock bredvid.',
      'Bajs: sätt en nedbrytbar påse eller sopsäck i toalettstolen, strö över kattsand, kompostströ eller sågspån och knyt ihop.',
      'Fråga kommunen var avfallet ska lämnas. Kommunen kan ställa ut containrar eller bajamajor.',
      'Bra att ha hemma: hink med lock, sopsäckar, kompostströ eller sågspån, toalettpapper, våtservetter, handsprit, blöjor och mensskydd.',
    ],
  },
  {
    emoji: '🧼',
    title: 'Hygien utan rinnande vatten',
    points: [
      'Handsprit till händerna, våtservetter till kroppen. Var extra noga efter toalettbesök och när du har hanterat avfall.',
      'Fempunktstvätt i ett handfat, helst med uppvärmt vatten: ansikte, händer, armhålor, underliv och sist fötter.',
      'Spara vatten: tvätta dig över handfatet i stället för att bada, och stäng kranen medan du borstar tänderna.',
      'Kläder kan tvättas för hand i en hink med uppvärmt vatten och handtvättmedel. Låt dem ligga i blöt och skölj väl.',
    ],
  },
];

export const WATER_LINKS = [
  { title: 'Dricksvatten i dunk', source: 'Livsmedelsverket', url: 'https://www.livsmedelsverket.se/beredskap/hemberedskap-privatperson/dricksvatten-i-dunk/' },
  { title: 'När du måste koka dricksvattnet', source: 'Livsmedelsverket', url: 'https://www.livsmedelsverket.se/livsmedel-och-innehall/dricksvatten/nar-du-maste-koka-dricksvattnet/' },
  { title: 'Hygien, tvätt och toalett', source: 'Myndigheten för civilt försvar', url: 'https://www.mcf.se/sv/rad-till-privatpersoner/hemberedskap---preppa-for-en-vecka/vatten/hygien-tvatt-och-toalett/' },
];
