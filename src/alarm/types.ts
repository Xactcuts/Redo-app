// Larmmodulen – DEMO. Typer som delas av centralen, larmskärmen, notisen och utskicket.
// En riktig version kan behålla typerna och byta ut backend.ts, notifier.ts och simulation.ts.

export type AlarmType = 'shelter' | 'evacuate' | 'allClear' | 'drill';

/** Ordningen i centralen. */
export const ALARM_TYPES: AlarmType[] = ['shelter', 'evacuate', 'drill', 'allClear'];

/** Ett larm så som det visas på den här telefonen (notis och larmskärm). */
export type Alarm = {
  id: string;
  type: AlarmType;
  /** Valfritt meddelande från centralen. */
  message?: string;
  /** Byggnaden (eller byggnaderna) som larmet gäller för den här telefonen. */
  building?: string;
  place?: string;
  /** När larmet skickades från centralen (ms). */
  sentAt: number;
  /** När larmet når telefonerna (sentAt + fördröjning). */
  deliverAt: number;
};

export type Building = {
  id: string;
  name: string;
  /** Simulerat antal mottagare. */
  recipients: number;
  places: string[];
};

export type Role = {
  id: string;
  title: string;
  /** Byggnaderna rollen får se och larma, eller alla. */
  buildingIds: string[] | 'all';
};

/** En påhittad mottagare i lägesbilden. */
export type Person = {
  id: string;
  name: string;
  /** Millisekunder efter att larmet nått telefonerna då personen svarar "I säkerhet", eller null om personen inte svarar. */
  respondAfterMs: number | null;
  /** Den här telefonen. */
  self?: boolean;
};

/** Ett utskick från centralen. */
export type Dispatch = {
  id: string;
  type: AlarmType;
  buildingIds: string[];
  place?: string;
  message?: string;
  roleId: string;
  sentAt: number;
  deliverAt: number;
  /** Hörde den här telefonen till någon av byggnaderna? */
  touchesPhone: boolean;
};

/** Läget i en byggnad efter det senaste larmet dit. */
export type BuildingStatus = {
  buildingId: string;
  dispatchId: string;
  type: AlarmType;
  place?: string;
  deliverAt: number;
  people: Person[];
  /** Satt när "Faran över" har skickats. */
  allClearAt?: number;
};

export type LogEntry = {
  id: string;
  sentAt: number;
  roleId: string;
  roleTitle: string;
  buildingIds: string[];
  type: AlarmType;
  place?: string;
  recipients: number;
  touchesPhone: boolean;
};

export const DELAYS_S = [0, 5, 10] as const;
export type DelayS = (typeof DELAYS_S)[number];
