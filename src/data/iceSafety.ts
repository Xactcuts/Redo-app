// Isvett – att vara säker på isen, och vad du gör om du eller någon annan går igenom.
//
// Underlag (kontrollerat 2026-12-02):
// - Svenska Livräddningssällskapet, "Isvett" (affisch, juni 2026): nio regler, bland annat kärnis minst 10 cm,
//   isens svaga punkter (råk, vindbrunn, ränna, bro, grund, avlopp, utlopp, inlopp, sund, udde, brygga, vass),
//   lägg dig på mage på svag is, ta dig upp med isdubbarna samma väg som du kom och använd förlängda armen.
//   https://svenskalivraddningssallskapet.se/bad-bat-isvett-och-vadervett/
// - 1177, "Så gör du vid nedkylning" (samma källa som nedkylningsguiden i src/data/firstAid.ts).
// Köldchocken och att rulla bort från hålet är allmän livräddningskunskap som inte står på affischen.
// GRANSKA: Svenska Livräddningssällskapet (eller annan instruktör i isvett) innan publicering.
import { prepItems, type PrepCategory } from './checklist';

export const ICE_INTRO =
  'Isen kan bära på ett ställe och vara tunn bara några meter bort. Med rätt utrustning, sällskap och kunskap om isens svaga punkter blir turen både roligare och säkrare.';

/** Livräddningssällskapets grundregler, i deras ordning. */
export const ICE_RULES = [
  'Tala om vart du ska och när du tror att du är tillbaka.',
  'Kärnis ska vara minst 10 cm tjock.',
  'Känn till isens svaga punkter.',
  'Ta med dig räddningsutrustning på isen.',
  'Gå aldrig ut på is om du inte är säker på att den håller.',
  'Ha alltid sällskap på och vid isen.',
];

export const ICE_THICKNESS = {
  title: 'Hur tjock ska isen vara?',
  text: 'Kärnis – den klara, mörka isen – ska vara minst 10 cm tjock. Snöis och vit, porös is bär mycket sämre än kärnis. Mät med ispiken och känn efter hela tiden – tjockleken kan ändras snabbt.',
};

/** Isens svaga punkter enligt Livräddningssällskapet. */
export const WEAK_SPOTS = [
  'Vid in- och utlopp, i sund och runt uddar – där strömmar vattnet och isen blir tunnare.',
  'Vid bryggor, broar och vass, och över grund.',
  'Vid avlopp och i rännor efter båtar.',
  'Råkar – sprickor som kan öppna sig – och vindbrunnar, där vinden har hållit vattnet öppet.',
];

/** Utrustning som checklista (sparas lokalt med prefixet iceSafety:). */
export const ICE_GEAR: PrepCategory[] = [
  {
    id: 'gear',
    emoji: '🧰',
    title: 'Räddningsutrustning',
    why: 'Utrustningen gör att du kan ta dig upp själv – och hjälpa någon annan – om isen brister.',
    items: prepItems('ice', [
      'Isdubbar runt halsen, så att de alltid är nåbara',
      'Ispik för att känna på isen framför dig',
      'Livlina (kastlina) som du kan kasta till någon',
      'Flytväst eller ryggsäck med flytkudde och bröstrem',
      'Ombyte i en vattentät påse',
      'Telefon i ett vattentätt fodral',
      'Sällskap – gå aldrig ensam',
    ]),
  },
];

/** Om du själv går igenom isen. Gratis – livräddande råd låses aldrig. */
export const IF_YOU_FALL = [
  { title: 'Andas lugnt', text: 'Det kalla vattnet gör att du flämtar. Försök lugna andningen den första minuten – du har tid.' },
  { title: 'Vänd dig om', text: 'Vänd dig mot hållet du kom ifrån. Där bar isen nyss.' },
  { title: 'Ta dig upp', text: 'Lägg armarna på iskanten, sparka med benen och dra dig upp med isdubbarna.' },
  { title: 'Rulla bort', text: 'Res dig inte direkt. Ligg på mage och rulla eller åla bort från hålet, samma väg som du kom.' },
  { title: 'Värm dig och larma', text: 'Byt till torra kläder så fort du kan. Ring 112 om du inte kan ta dig i säkerhet eller börjar bli nedkyld.' },
];

/** Om någon annan går igenom isen. Gratis. */
export const HELP_SOMEONE = [
  'Ring 112 direkt – eller be någon annan ringa.',
  'Gå inte fram till hålet. Lägg dig på mage om du måste ut på svag is.',
  'Använd förlängda armen: räck ut en livlina, en stav, en gren eller ett klädesplagg.',
  'Dra personen upp och bort från hålet, samma väg som hen kom.',
  'Ta personen i lä, byt till torra kläder och håll hen varm tills hjälpen kommer.',
];

export const ICE_LINK = { title: 'Isvett – Svenska Livräddningssällskapet', url: 'https://svenskalivraddningssallskapet.se/bad-bat-isvett-och-vadervett/' };
