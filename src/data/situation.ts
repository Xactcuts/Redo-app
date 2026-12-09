// Lägesbild – länkar för att själv följa vad som händer just nu.
//
// Underlag (kontrollerat 2026-12-02). Endast länkar ut – ingenting bäddas in i appen,
// eftersom tjänsterna har egna användarvillkor.
// GRANSKA: öppna varje länk innan publicering.

export type SituationLink = {
  id: string;
  title: string;
  text: string;
  url: string;
  /** true = officiell källa från myndighet. */
  official?: boolean;
};

export const SITUATION_GROUPS: { id: string; title: string; links: SituationLink[] }[] = [
  {
    id: 'official',
    title: 'Officiell information',
    links: [
      {
        id: 'krisinformation',
        title: 'Krisinformation.se',
        text: 'Myndigheternas samlade information vid kriser och allvarliga händelser.',
        url: 'https://www.krisinformation.se',
        official: true,
      },
      {
        id: 'smhi',
        title: 'SMHI – vädervarningar',
        text: 'Aktuella varningar för storm, snö, regn, brandrisk och höga flöden.',
        url: 'https://www.smhi.se',
        official: true,
      },
      {
        id: 'trafikverket',
        title: 'Trafikverket – trafikläget',
        text: 'Olyckor, avstängda vägar och störningar i trafiken.',
        url: 'https://www.trafikverket.se',
        official: true,
      },
    ],
  },
  {
    id: 'air',
    title: 'Flyg i realtid',
    links: [
      {
        id: 'flightradar24',
        title: 'Flightradar24',
        text: 'Se flyg och helikoptrar i luften just nu, till exempel ambulans- och räddningshelikoptrar vid en insats.',
        url: 'https://www.flightradar24.com',
      },
      {
        id: 'adsbexchange',
        title: 'ADS-B Exchange',
        text: 'Ofiltrerad flygkarta som visar fler luftfartyg än många andra tjänster.',
        url: 'https://globe.adsbexchange.com',
      },
    ],
  },
];

export const AIR_NOTE =
  'Var försiktig med militär verksamhet: sprid inte bilder, positioner eller uppgifter om militära flygplan, fordon eller förband – särskilt vid höjd beredskap. Det kan hjälpa en motståndare.';

export const SITUATION_DISCLAIMER =
  'Flygspårningstjänsterna drivs av privata företag. Vid en kris gäller alltid myndigheternas information – lyssna på Sveriges Radio P4 och följ Krisinformation.se.';
