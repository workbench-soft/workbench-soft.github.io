import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { isCampaignMission } from '../src/shared/machine-campaign-ledger.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';

export const PARTICIPATION_KEY = 'room-participation-v1';
const LIMIT = 64;
export type Participation = { schemaVersion: 1; level: number; rev: number; actors: string[] };

export function emptyParticipation(record: Pick<RoomRecord, 'level' | 'rev'>): Participation {
  return { schemaVersion: 1, level: record.level, rev: record.rev, actors: [] };
}

export function readParticipation(value: unknown, record: RoomRecord): Participation {
  if (value == null) return emptyParticipation(record);
  const p = value as Participation;
  if (
    p.schemaVersion !== 1 ||
    !Number.isSafeInteger(p.rev) ||
    !Array.isArray(p.actors) ||
    p.actors.length > LIMIT ||
    !p.actors.every(isCommandId) ||
    new Set(p.actors).size !== p.actors.length
  ) {
    throw new Error('Invalid saved participation');
  }
  // Old rollback builds can change the room without recording participation.
  if (p.rev !== record.rev || p.level !== record.level) return emptyParticipation(record);
  return { ...p, actors: [...p.actors] };
}

export function joined(p: Participation, actor?: string): Participation {
  if (!isCampaignMission(p.level) || !isCommandId(actor) || p.actors.includes(actor)) return p;
  if (p.actors.length >= LIMIT) throw new Error('Mission participant limit reached');
  return { ...p, actors: [...p.actors, actor] };
}

export function nextParticipation(
  p: Participation,
  before: RoomRecord,
  next: RoomRecord,
  actor?: string,
  replaceMission = false,
) {
  const base =
    replaceMission || before.level !== next.level || before.won ? emptyParticipation(next) : { ...p, rev: next.rev };
  return joined(base, actor);
}
