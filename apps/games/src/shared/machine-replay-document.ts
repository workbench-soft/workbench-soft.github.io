import { decodeBackup, type BlueprintBackup } from './machine-blueprint-backup.ts';
import { decodeSavedRun, type RunCheckpointV2 } from './machine-run-checkpoint.ts';
import { REPLAY_ENGINE, blueprintHash } from './machine-checkpoint.ts';
import { currentMissionProgressIdentity, missionProgressCompatibility } from './machine-mission-progress.ts';
import { validSwitchTarget } from './machine-run-switch-events.ts';
import type { RoomRecord } from './machine-room-record.ts';

export const REPLAY_DOCUMENT_BYTES = 256 * 1024;
export type ReplayDocument = {
  format: 'kinetic-replay';
  schemaVersion: 1;
  engine: typeof REPLAY_ENGINE;
  seed: 0;
  blueprint: BlueprintBackup;
  checkpoint: RunCheckpointV2;
};
export function decodeReplayDocument(value: unknown): ReplayDocument {
  if (!value || typeof value !== 'object') throw Error('Choose a Kinetic replay file.');
  const r = value as ReplayDocument;
  if (r.format !== 'kinetic-replay' || r.schemaVersion !== 1 || r.engine !== REPLAY_ENGINE || r.seed !== 0)
    throw Error('This replay needs its matching Kinetic physics and file version.');
  const blueprint = decodeBackup(r.blueprint),
    checkpoint = decodeSavedRun(r.checkpoint);
  if (!checkpoint || checkpoint.schemaVersion !== 2 || checkpoint.tick < 1) throw Error('Invalid replay clock.');
  if (
    checkpoint.switchEvents?.some(
      (event) =>
        !validSwitchTarget(
          blueprint.design.parts.find((part) => part.id === event.partId),
          event.on,
        ) ||
        (checkpoint.phase === 'victory' && event.tick >= checkpoint.tick),
    )
  )
    throw Error('Invalid replay input log.');
  return { format: 'kinetic-replay', schemaVersion: 1, engine: REPLAY_ENGINE, seed: 0, blueprint, checkpoint };
}
export function parseReplayDocument(raw: string) {
  if (new TextEncoder().encode(raw).byteLength > REPLAY_DOCUMENT_BYTES)
    throw Error('Replay files must be at most 256 KiB.');
  return decodeReplayDocument(JSON.parse(raw));
}
export function replayRecord(r: ReplayDocument): RoomRecord {
  return {
    schemaVersion: 1,
    design: r.blueprint.design,
    level: r.blueprint.level,
    rev: r.checkpoint.revision,
    won: r.checkpoint.phase === 'victory',
  };
}
export async function validateReplayDocument(value: unknown) {
  const r = decodeReplayDocument(value);
  if (new TextEncoder().encode(JSON.stringify(r)).byteLength > REPLAY_DOCUMENT_BYTES)
    throw Error('Replay files must be at most 256 KiB.');
  if (r.blueprint.mission && (await missionProgressCompatibility(r.blueprint.level, r.blueprint.mission)) !== 'current')
    throw Error('The replay mission identity does not match the current rules and physics.');
  if (r.checkpoint.blueprintHash !== (await blueprintHash(replayRecord(r))))
    throw Error('The replay blueprint or mission rules do not match its recorded run.');
  return r;
}
export async function createReplayDocument(record: RoomRecord, checkpoint: RunCheckpointV2, name = 'Workshop replay') {
  const mission = await currentMissionProgressIdentity(record.level);
  const blueprint = decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    name,
    savedAt: Date.now(),
    level: record.level,
    design: record.design,
    ...(mission ? { mission } : {}),
  });
  return validateReplayDocument({
    format: 'kinetic-replay',
    schemaVersion: 1,
    engine: REPLAY_ENGINE,
    seed: 0,
    blueprint,
    checkpoint,
  });
}
