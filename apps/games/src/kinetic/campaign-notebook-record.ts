import { decodeMissionProgressIdentity, type MissionProgressIdentity } from '../shared/machine-mission-progress.ts';

export type CampaignRecord = {
  schemaVersion: 1;
  key: string;
  level: number;
  identity: MissionProgressIdentity;
  attempts: number;
  hintsUsed: number;
  completed: boolean;
  bestParts?: number;
};

export function notebookKey(identity: MissionProgressIdentity): string {
  if (!decodeMissionProgressIdentity(identity)) throw Error('Invalid mission identity');
  return [identity.missionId, identity.missionRevision, identity.solverVersion].join(':');
}

export function newCampaignRecord(identity: MissionProgressIdentity): CampaignRecord {
  return {
    schemaVersion: 1,
    key: notebookKey(identity),
    level: identity.missionId,
    identity,
    attempts: 0,
    hintsUsed: 0,
    completed: false,
  };
}

export function decodeCampaignRecord(value: unknown): CampaignRecord {
  const record = value as CampaignRecord;
  if (
    !record ||
    record.schemaVersion !== 1 ||
    !decodeMissionProgressIdentity(record.identity) ||
    record.key !== notebookKey(record.identity) ||
    record.level !== record.identity.missionId ||
    !Number.isSafeInteger(record.attempts) ||
    record.attempts < 0 ||
    !Number.isInteger(record.hintsUsed) ||
    record.hintsUsed < 0 ||
    record.hintsUsed > 3 ||
    typeof record.completed !== 'boolean' ||
    (record.bestParts !== undefined && (!Number.isSafeInteger(record.bestParts) || record.bestParts < 0))
  )
    throw Error('Invalid campaign notebook record');
  return record;
}
