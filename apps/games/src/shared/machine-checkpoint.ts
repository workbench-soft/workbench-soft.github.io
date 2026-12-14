import { decodeSwitchEvents, validSwitchTarget, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { linkSignature } from './machine-wire-roles.ts';
import { partSignature } from './machine-part-settings.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { isCommandId } from './machine-edit-envelope.ts';
import { getLevel } from './machine-levels.ts';
import { hashMissionRules } from './machine-mission-rule-digest.ts';
import { spaceOf } from './machine-space.ts';
import { SPATIAL_ENGINE } from './spatial/rapier-load.ts';

// Bump on any change to physics, catalog, objectives, or fixed-step semantics.
export const REPLAY_ENGINE = 'kinetic-planck-1.5.1-replay-v37-distinct-route-contacts';
export const RUN_BUDGET_MS = 120_000;
export const MAX_RUN_TICKS = 7200;

export type RunCheckpoint = {
  schemaVersion: 1;
  engine: typeof REPLAY_ENGINE;
  runId: string;
  revision: number;
  blueprintHash: string;
  tick: number;
  elapsedMs: number;
  phase: 'paused' | 'timeout';
  switchEvents?: RunSwitchEvent[];
};

const integer = (value: unknown, max: number): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= max;

export function decodeCheckpoint(value: unknown): RunCheckpoint | undefined {
  if (!value || typeof value !== 'object') return;
  const c = value as RunCheckpoint;
  if (
    c.schemaVersion !== 1 ||
    c.engine !== REPLAY_ENGINE ||
    !isCommandId(c.runId) ||
    !integer(c.revision, Number.MAX_SAFE_INTEGER) ||
    typeof c.blueprintHash !== 'string' ||
    !/^[a-f0-9]{64}$/.test(c.blueprintHash) ||
    !integer(c.tick, MAX_RUN_TICKS) ||
    !integer(c.elapsedMs, RUN_BUDGET_MS) ||
    (c.phase !== 'paused' && c.phase !== 'timeout') ||
    (c.phase === 'timeout') !== (c.elapsedMs === RUN_BUDGET_MS || c.tick === MAX_RUN_TICKS)
  )
    return;
  const events = decodeSwitchEvents(c.switchEvents, c.tick);
  if (!events) return;
  return c.switchEvents === undefined ? c : { ...c, switchEvents: events };
}

export async function blueprintHash(record: RoomRecord): Promise<string> {
  const parts = record.design.parts.map(partSignature);
  const links = record.design.links.map(linkSignature);
  const level = getLevel(record.level);
  if (!level && record.level !== -1) throw Error('Unknown checkpoint mission');
  const rules = level ? await hashMissionRules(level) : null;
  // Planar input keeps its historical shape; spatial input names its solver, so a Rapier bump retires old runs.
  const tail = spaceOf(record.design) === 'spatial' ? ['spatial', SPATIAL_ENGINE] : [];
  const input = new TextEncoder().encode(JSON.stringify([record.level, parts, links, rules, ...tail]));
  const hash = await crypto.subtle.digest('SHA-256', input);
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
}

export async function matchesCheckpoint(checkpoint: RunCheckpoint, record: RoomRecord): Promise<boolean> {
  if (record.won || checkpoint.engine !== REPLAY_ENGINE || checkpoint.revision !== record.rev) return false;
  if (
    checkpoint.switchEvents?.some(
      (event) =>
        !validSwitchTarget(
          record.design.parts.find((part) => part.id === event.partId),
          event.on,
        ),
    )
  )
    return false;
  return checkpoint.blueprintHash === (await blueprintHash(record));
}
