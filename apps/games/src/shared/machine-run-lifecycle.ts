import { bodies, type Blueprint, type Body } from './machine.ts';
import { step } from './machine-physics.ts';
import { reached } from './machine-objectives.ts';
import { contacted } from './machine-contacts.ts';
import { getLevel } from './machine-levels.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';
import {
  blueprintHash,
  MAX_RUN_TICKS,
  REPLAY_ENGINE,
  RUN_BUDGET_MS,
  type RunCheckpoint,
} from './machine-checkpoint.ts';
import { decodeSwitchEvents, type RunSwitchEvent } from './machine-run-switch-events.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { spaceOf } from './machine-space.ts';
import { stepSpatial } from './spatial/spatial-world.ts';
import { beginEventTick } from './machine-physics-events.ts';

// A fresh model array owns fresh solver, contact, signal and objective state.
// Planck connects and prepares its world lazily on the first fixed tick.
export function createRun(design: Blueprint): Body[] {
  return bodies(design);
}

// A spatial design needs `prepareSpace` awaited first; planar runs never load Rapier.
export function advanceRun(live: Body[], design: Blueprint, level: number): boolean {
  bindLevelTerrain(live, getLevel(level));
  bindWorldConditions(live, getLevel(level));
  if (spaceOf(design) === 'spatial') {
    // Goals that settle over ticks, such as a hole, count on the trace tick the planar step keeps too.
    beginEventTick(live);
    stepSpatial(live, design.links);
  } else step(live, design.links);
  return reached(level, live, (id, kind) => contacted(live, id, kind));
}

export type RunPosition = Readonly<{ runId?: string; tick: number; elapsedMs: number }>;

// Serialize the recipe for deterministic reconstruction, never raw Planck
// objects or client-provided physical poses.
export async function serializeRun(
  record: RoomRecord,
  position: RunPosition,
  switchEvents?: readonly RunSwitchEvent[],
): Promise<RunCheckpoint | undefined> {
  const { runId, tick, elapsedMs } = position;
  if (!runId || record.won) return;
  const events = decodeSwitchEvents(switchEvents, tick);
  if (!events) throw Error('Invalid run switch journal');
  const expired = elapsedMs >= RUN_BUDGET_MS || tick >= MAX_RUN_TICKS;
  return {
    schemaVersion: 1,
    engine: REPLAY_ENGINE,
    runId,
    revision: record.rev,
    blueprintHash: await blueprintHash(record),
    tick,
    elapsedMs,
    phase: expired ? 'timeout' : 'paused',
    ...(events.length ? { switchEvents: events } : {}),
  };
}
