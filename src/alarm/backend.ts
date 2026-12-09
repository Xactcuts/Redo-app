// Larmmodulen – DEMO. Utskicket: byggnader, roller, larm, lägesbild och logg.
//
// Det här är den enda fil som behöver bytas mot en riktig server. `AlarmBackend` beskriver vad
// appen behöver. `demoBackend` gör allt lokalt: kontrollerar rollen, simulerar mottagarna,
// skriver loggen och säger om den här telefonen berörs. Inget skickas över nätet.
import { BUILDINGS, buildingById, buildingNames, totalRecipients } from './buildings';
import { ROLES, canAlarm, roleById } from './roles';
import { createPeople } from './simulation';
import { addLog, getAlarmState, setAlarmState } from './store';
import type { AlarmType, Building, BuildingStatus, Dispatch, Role } from './types';

export type SendRequest = {
  roleId: string;
  buildingIds: string[];
  type: AlarmType;
  place?: string;
  message?: string;
  delayS: number;
};

export type SendReceipt = {
  dispatch: Dispatch;
  recipients: number;
  buildingNames: string;
  /** Byggnaderna bland de larmade som den här telefonen hör till. */
  phoneBuildingIds: string[];
};

export interface AlarmBackend {
  buildings(): Building[];
  roles(): Role[];
  /** Skickar larmet. Kastar fel om rollen inte får larma någon av byggnaderna. */
  send(req: SendRequest, now?: number): SendReceipt;
}

export class NotAllowedError extends Error {}

export const demoBackend: AlarmBackend = {
  buildings: () => BUILDINGS,
  roles: () => ROLES,

  send(req, now = Date.now()) {
    const ids = [...new Set(req.buildingIds)];
    if (ids.length === 0) throw new Error('Välj minst en byggnad.');
    const blocked = ids.filter((id) => !buildingById(id) || !canAlarm(req.roleId, id));
    if (blocked.length > 0) throw new NotAllowedError(`${roleById(req.roleId).title} får inte larma ${buildingNames(blocked)}.`);

    const { membership, statuses } = getAlarmState();
    const phoneBuildingIds = ids.filter((id) => membership.includes(id));
    const dispatch: Dispatch = {
      id: String(now),
      type: req.type,
      buildingIds: ids,
      place: req.place,
      message: req.message,
      roleId: req.roleId,
      sentAt: now,
      deliverAt: now + req.delayS * 1000,
      touchesPhone: phoneBuildingIds.length > 0,
    };

    // Lägesbild per byggnad. "Faran över" behåller siffrorna från larmet före.
    const next: Record<string, BuildingStatus> = { ...statuses };
    for (const id of ids) {
      const prev = statuses[id];
      if (req.type === 'allClear') {
        next[id] = prev
          ? { ...prev, allClearAt: dispatch.deliverAt }
          : { buildingId: id, dispatchId: dispatch.id, type: 'allClear', place: req.place, deliverAt: dispatch.deliverAt, people: [], allClearAt: dispatch.deliverAt };
        continue;
      }
      next[id] = {
        buildingId: id,
        dispatchId: dispatch.id,
        type: req.type,
        place: req.place,
        deliverAt: dispatch.deliverAt,
        people: createPeople(id, buildingById(id)!.recipients, now, membership.includes(id)),
      };
    }
    setAlarmState({ statuses: next });

    const recipients = totalRecipients(ids);
    addLog({
      id: dispatch.id,
      sentAt: now,
      roleId: req.roleId,
      roleTitle: roleById(req.roleId).title,
      buildingIds: ids,
      type: req.type,
      place: req.place,
      recipients,
      touchesPhone: dispatch.touchesPhone,
    });
    return { dispatch, recipients, buildingNames: buildingNames(ids), phoneBuildingIds };
  },
};
