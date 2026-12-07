import { decodeCheckpoint, type RunCheckpoint } from '../shared/machine-checkpoint.ts';
import { decodeSavedRun, type RunCheckpointV2 } from '../shared/machine-run-checkpoint.ts';
import { validRunTiming, type RunTiming } from '../shared/machine-run-timebase.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';

type LocalRunIdentity = { id: string; revision: number; stamp: number; savedAt: number; won: boolean };
export type LegacyLocalRun = LocalRunIdentity & { schemaVersion: 1; checkpoint?: RunCheckpoint };
export type ControlledLocalRun = LocalRunIdentity & {
  schemaVersion: 2;
  controlRev: number;
  timing: RunTiming;
  checkpoint?: RunCheckpointV2;
};
export type LocalRunRecord = LegacyLocalRun | ControlledLocalRun;
const integer = (n: number) => Number.isSafeInteger(n) && n >= 0;
const invalid = () => Error('Invalid local simulation checkpoint');

export function decodeLocalRun(value: unknown): LocalRunRecord {
  const record = value as LocalRunRecord;
  if (
    !record ||
    (record.schemaVersion !== 1 && record.schemaVersion !== 2) ||
    !isCommandId(record.id) ||
    !integer(record.revision) ||
    !integer(record.stamp) ||
    !integer(record.savedAt) ||
    typeof record.won !== 'boolean'
  )
    throw invalid();
  const identity = {
    id: record.id,
    revision: record.revision,
    stamp: record.stamp,
    savedAt: record.savedAt,
    won: record.won,
  };
  if (record.schemaVersion === 1) {
    const checkpoint = record.checkpoint === undefined ? undefined : decodeCheckpoint(record.checkpoint);
    if (
      (record.checkpoint !== undefined && !checkpoint) ||
      (checkpoint && checkpoint.revision !== record.revision) ||
      (record.won && (!checkpoint || checkpoint.tick < 1))
    )
      throw invalid();
    return { schemaVersion: 1, ...identity, ...(checkpoint ? { checkpoint } : {}) };
  }
  const saved = record.checkpoint === undefined ? undefined : decodeSavedRun(record.checkpoint);
  if (
    (record.checkpoint !== undefined && saved?.schemaVersion !== 2) ||
    !integer(record.controlRev) ||
    !validRunTiming(record.timing, saved?.tick ?? 0)
  )
    throw invalid();
  const checkpoint = saved?.schemaVersion === 2 ? saved : undefined;
  const { speed, elapsedUs, demandUnits } = record.timing;
  if (
    record.won !== (checkpoint?.phase === 'victory') ||
    (!checkpoint && (elapsedUs !== 0 || demandUnits !== 0)) ||
    (checkpoint &&
      (checkpoint.revision !== record.revision ||
        checkpoint.controlRev !== record.controlRev ||
        checkpoint.timing.speed !== speed ||
        checkpoint.timing.elapsedUs !== elapsedUs ||
        checkpoint.timing.demandUnits !== demandUnits))
  )
    throw invalid();
  return {
    schemaVersion: 2,
    ...identity,
    controlRev: record.controlRev,
    timing: { speed, elapsedUs, demandUnits },
    ...(checkpoint ? { checkpoint } : {}),
  };
}
