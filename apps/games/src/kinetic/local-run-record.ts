import { decodeCheckpoint, type RunCheckpoint } from '../shared/machine-checkpoint.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';

export type LocalRunRecord = {
  schemaVersion: 1;
  id: string;
  revision: number;
  stamp: number;
  savedAt: number;
  won: boolean;
  checkpoint?: RunCheckpoint;
};

export function decodeLocalRun(value: unknown): LocalRunRecord {
  const record = value as LocalRunRecord;
  if (
    !record ||
    record.schemaVersion !== 1 ||
    !isCommandId(record.id) ||
    !Number.isSafeInteger(record.revision) ||
    record.revision < 0 ||
    !Number.isSafeInteger(record.stamp) ||
    record.stamp < 0 ||
    !Number.isSafeInteger(record.savedAt) ||
    record.savedAt < 0 ||
    typeof record.won !== 'boolean' ||
    (record.checkpoint !== undefined && !decodeCheckpoint(record.checkpoint)) ||
    (record.checkpoint && record.checkpoint.revision !== record.revision) ||
    (record.won && (!record.checkpoint || record.checkpoint.tick < 1))
  )
    throw Error('Invalid local simulation checkpoint');
  return {
    schemaVersion: 1,
    id: record.id,
    revision: record.revision,
    stamp: record.stamp,
    savedAt: record.savedAt,
    won: record.won,
    ...(record.checkpoint ? { checkpoint: decodeCheckpoint(record.checkpoint)! } : {}),
  };
}
