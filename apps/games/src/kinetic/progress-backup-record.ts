import { progressBackupCopy } from './progress-backup-copy.ts';
import { decodeMissionProgressIdentity, type MissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { decodeCampaignRecord, type CampaignRecord } from './campaign-notebook-record.ts';
import { COMPLETION_VERSIONS, completionVersionKey, deviceCompletion } from './personal-progress-record.ts';

export const PROGRESS_BYTES = 5 * 1024 * 1024;
export const PROGRESS_RECORDS = 10000;
export type PortableCompletion = { level: number; identities: MissionProgressIdentity[] };
export type ProgressBackup = {
  kind: 'kinetic-personal-progress';
  schemaVersion: 1;
  catalogVersion: 1;
  savedAt: number;
  completed: PortableCompletion[];
  notebook: CampaignRecord[];
};

export function decodeProgressBackup(value: unknown): ProgressBackup {
  const data = value as ProgressBackup;
  if (
    !data ||
    Array.isArray(data) ||
    data.kind !== 'kinetic-personal-progress' ||
    data.schemaVersion !== 1 ||
    data.catalogVersion !== 1 ||
    !Number.isSafeInteger(data.savedAt) ||
    data.savedAt < 0 ||
    !Array.isArray(data.completed) ||
    data.completed.length > PROGRESS_RECORDS ||
    !Array.isArray(data.notebook) ||
    data.notebook.length > PROGRESS_RECORDS
  )
    throw Error(progressBackupCopy().invalidBackup);
  const levels = new Set<number>();
  const completed = data.completed.map((entry) => {
    if (
      !entry ||
      levels.has(entry.level) ||
      !Array.isArray(entry.identities) ||
      entry.identities.length > COMPLETION_VERSIONS
    )
      throw Error(progressBackupCopy().invalidCompletions);
    const level = deviceCompletion(entry.level, 'imported-device').level;
    levels.add(level);
    const seen = new Set<string>();
    const identities = entry.identities.map((candidate) => {
      const identity = decodeMissionProgressIdentity(candidate);
      if (!identity || identity.missionId !== level || seen.has(completionVersionKey(identity)))
        throw Error(progressBackupCopy().invalidMissionVersion);
      seen.add(completionVersionKey(identity));
      return identity;
    });
    return { level, identities };
  });
  const keys = new Set<string>();
  const notebook = data.notebook.map((candidate) => {
    const entry = decodeCampaignRecord(candidate);
    if (keys.has(entry.key)) throw Error(progressBackupCopy().duplicateResult);
    keys.add(entry.key);
    return entry;
  });
  return { kind: data.kind, schemaVersion: 1, catalogVersion: 1, savedAt: data.savedAt, completed, notebook };
}

export function parseProgressBackup(raw: string) {
  if (new TextEncoder().encode(raw).byteLength > PROGRESS_BYTES) throw Error(progressBackupCopy().tooLarge);
  return decodeProgressBackup(JSON.parse(raw));
}

export function importedCompletions(backup: ProgressBackup) {
  return backup.completed.map(({ level, identities }) => ({
    ...deviceCompletion(level, 'imported-device'),
    ...(identities.length
      ? { versions: identities.map((identity) => ({ identity, source: 'imported-device' as const })) }
      : {}),
  }));
}
