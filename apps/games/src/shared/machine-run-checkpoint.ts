import {
  blueprintHash,
  decodeCheckpoint,
  MAX_RUN_TICKS,
  REPLAY_ENGINE,
  RUN_BUDGET_MS,
  type RunCheckpoint,
} from './machine-checkpoint.ts';
import { decodeSwitchEvents, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { validRunTiming, type RunTiming } from './machine-run-timebase.ts';
import type { RoomRecord } from './machine-room-record.ts';

export type RunCheckpointV2 = Omit<RunCheckpoint, 'schemaVersion' | 'phase'> & {
  schemaVersion: 2;
  phase: 'paused' | 'timeout' | 'victory';
  controlRev: number;
  timing: RunTiming;
};
export type SavedRun = RunCheckpoint | RunCheckpointV2;
export type ControlledPosition = {
  runId?: string;
  tick: number;
  elapsedMs: number;
  timing(): RunTiming;
};

export function decodeSavedRun(value: unknown): SavedRun | undefined {
  const old = decodeCheckpoint(value);
  if (old) return old;
  if (!value || typeof value !== 'object') return;
  const c = value as RunCheckpointV2;
  if (
    c.schemaVersion !== 2 ||
    !Number.isSafeInteger(c.controlRev) ||
    c.controlRev < 0 ||
    !validRunTiming(c.timing, c.tick) ||
    c.elapsedMs !== Math.floor(c.timing.elapsedUs / 1000)
  )
    return;
  const expired = c.tick === MAX_RUN_TICKS || c.timing.elapsedUs === RUN_BUDGET_MS * 1000;
  if (c.phase !== 'victory' && c.phase !== (expired ? 'timeout' : 'paused')) return;
  if (c.phase === 'victory' && c.tick < 1) return;
  const legacyPhase = c.tick === MAX_RUN_TICKS || c.elapsedMs === RUN_BUDGET_MS ? 'timeout' : 'paused';
  const base = decodeCheckpoint({ ...c, schemaVersion: 1, phase: legacyPhase });
  if (!base) return;
  return {
    schemaVersion: 2,
    engine: REPLAY_ENGINE,
    runId: base.runId,
    revision: base.revision,
    blueprintHash: base.blueprintHash,
    tick: base.tick,
    elapsedMs: base.elapsedMs,
    phase: c.phase,
    controlRev: c.controlRev,
    timing: { speed: c.timing.speed, elapsedUs: c.timing.elapsedUs, demandUnits: c.timing.demandUnits },
    ...(base.switchEvents ? { switchEvents: base.switchEvents } : {}),
  };
}

export async function serializeControlledRun(
  record: RoomRecord,
  position: ControlledPosition,
  controlRev: number,
  switchEvents: readonly RunSwitchEvent[] = [],
  won = record.won,
): Promise<RunCheckpointV2 | undefined> {
  const timing = position.timing();
  const { runId, tick } = position;
  if (!runId) return;
  const events = decodeSwitchEvents(switchEvents, tick);
  if (!events || !validRunTiming(timing, tick)) throw Error('Invalid controlled run');
  return {
    schemaVersion: 2,
    engine: REPLAY_ENGINE,
    runId,
    revision: record.rev,
    blueprintHash: await blueprintHash(record),
    tick,
    elapsedMs: Math.floor(timing.elapsedUs / 1000),
    phase: won ? 'victory' : timing.elapsedUs === RUN_BUDGET_MS * 1000 || tick === MAX_RUN_TICKS ? 'timeout' : 'paused',
    controlRev,
    timing,
    ...(events.length ? { switchEvents: events } : {}),
  };
}
