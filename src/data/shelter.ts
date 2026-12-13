// Skyddsrum och stanna inne (REDO_PLAN.md modul 44, skärmen Shelter) – ALWAYS_FREE.
//
// Underlag (kontrollerat 2026-12-13):
// - Krisinformation.se, "Så låter de olika varningssignalerna" (uppdaterad 2026-09-25) och "Viktigt meddelande till
//   allmänheten – så funkar det" (uppdaterad 2026-12-07): gå inomhus, stäng fönster, dörrar och om möjligt
//   ventilation, lyssna på Sveriges Radio P4, följ Krisinformation.se eller ring 113 13, följ uppmaningarna i meddelandet.
// - MCF, "Utomhusvarning – Hesa Fredrik" (granskad 2026-11-16): flyglarm – ta dig genast till skyddsrum, källare
//   eller annan skyddad plats, inomhus skyddar bättre än utomhus, helst ett rum utan fönster.
// - MCF, "Bra att veta om skyddsrum" (granskad 2026-09-24): märkning, närmaste skyddsrum, vad du tar med och vad som
//   inte får tas med, om inget skyddsrum finns. Antalet skyddsrum (ca 64 000) enligt MCF:s kartportal.
// - Skyddsrumskartan: MCF:s skyddsrumssida länkar till kartportalen kartor.mcf.se/kartportal (den gamla adressen
//   gisapp.msb.se omdirigeras dit). Länka till portalen, eftersom djuplänken till kartan kan ändras.
// GRANSKA: MCF (skyddsrum och VMA). Kontrollera länken till kartportalen minst en gång om året.

export const SHELTER_MAP_URL = 'https://kartor.mcf.se/kartportal/';
export const SHELTER_INFO_URL = 'https://www.mcf.se/sv/rad-till-privatpersoner/skyddsrum-utrymning-och-varningssystem/bra-att-veta-om-skyddsrum/';
export const VMA_INFO_URL = 'https://www.krisinformation.se/varningssystem/vma-flyglarm-och-beredskapslarm/viktigt-meddelande-till-allmanheten-sa-funkar-det/';

export const SHELTER_INTRO =
  'Vid ett VMA om att gå inomhus räcker det oftast att stanna inne och stänga ute luften. Vid flyglarm söker du skydd direkt – i ett skyddsrum eller på närmaste skyddade plats.';

/** VMA med uppmaning att gå inomhus – i den ordning man gör det. */
export const STAY_INSIDE = [
  'Gå inomhus.',
  'Stäng fönster och dörrar, och stäng av ventilationen om det går.',
  'Lyssna på Sveriges Radio P4, eller följ tv och text-tv.',
  'Följ det som står i meddelandet. Mer information finns på Krisinformation.se och på 113 13.',
  'Stanna inne tills myndigheterna säger att faran är över.',
];

export const AIR_RAID = [
  'Ta dig genast till närmaste skyddsrum, källare eller annan skyddad plats.',
  'Hinner du inte dit: inomhus skyddar bättre än utomhus, helst i ett rum utan fönster.',
  'Stanna tills signalen Faran över – en lång obruten ton i 30 sekunder – eller tills myndigheterna säger något annat.',
];

export const SHELTER_FACTS = [
  'Det finns ungefär 64 000 skyddsrum i Sverige. De är märkta med en orange skylt med blå triangel och texten SKYDDSRUM.',
  'Du har inget eget skyddsrum – gå till det som är närmast där du är.',
  'Ta reda på var närmaste skyddsrum finns, både hemma och där du är på dagarna.',
  'Skyddsrummet har vatten, värme, ventilation och toalett – men ingen mat. Ta bara med det nödvändigaste.',
];

export const SHELTER_BAG = [
  'Ficklampa',
  'Vatten i flaska, mugg eller kåsa',
  'Mat som tål rumstemperatur och inte behöver tillagas',
  'Hygienartiklar och toalettpapper',
  'Mediciner och dosett',
  'Glasögon, linser eller hörapparat',
  'Första hjälpen-utrustning',
  'Varma kläder',
  'Id-kort, kontanter och kontokort',
  'Nycklar',
  'Mobil och laddare eller powerbank',
  'Batteri- eller vevradio',
  'Ligg- eller sittunderlag',
  'Hörselkåpor eller öronproppar',
];

export const SHELTER_NOT_ALLOWED = ['Husdjur', 'Spritkök', 'Brännbara vätskor och gaser'];

export const NO_SHELTER = [
  'Är skyddsrummet fullt eller finns inget nära: gå till ett annat skyddsrum.',
  'Sök annars skydd i en källare, en tunnel eller en tunnelbanestation.',
  'I nödfall skyddar en stadig byggnad bättre än att vara ute.',
];
