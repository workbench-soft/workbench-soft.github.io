import { decodeMissionProgressIdentity, type MissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { betterCampaignScore, decodeCampaignResult, type CampaignResult } from './campaign-notebook-result.ts';
import { campaignNotebookCopy } from './campaign-notebook-copy.ts';

export type CampaignRecord = {
  schemaVersion: 1;
  key: string;
  level: number;
  identity: MissionProgressIdentity;
  attempts: number;
  hintsUsed: number;
  completed: boolean;
  bestParts?: number;
  bestResult?: CampaignResult;
};

export function notebookKey(identity: MissionProgressIdentity): string {
  if (!decodeMissionProgressIdentity(identity)) throw Error(campaignNotebookCopy().invalidIdentity);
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
  const identity = decodeMissionProgressIdentity(record?.identity);
  if (
    !record ||
    Array.isArray(record) ||
    record.schemaVersion !== 1 ||
    !identity ||
    record.key !== notebookKey(identity) ||
    record.level !== identity.missionId ||
    !Number.isSafeInteger(record.attempts) ||
    record.attempts < 0 ||
    !Number.isInteger(record.hintsUsed) ||
    record.hintsUsed < 0 ||
    record.hintsUsed > 3 ||
    typeof record.completed !== 'boolean' ||
    (record.bestParts !== undefined &&
      (!record.completed || !Number.isSafeInteger(record.bestParts) || record.bestParts < 0 || record.bestParts > 240))
  )
    throw Error(campaignNotebookCopy().invalidRecord);
  const bestResult = record.bestResult === undefined ? undefined : decodeCampaignResult(record.bestResult);
  if (bestResult && bestResult.parts !== record.bestParts) throw Error(campaignNotebookCopy().mismatchedBest);
  return {
    schemaVersion: 1,
    key: record.key,
    level: record.level,
    identity,
    attempts: record.attempts,
    hintsUsed: record.hintsUsed,
    completed: record.completed,
    ...(record.bestParts !== undefined ? { bestParts: record.bestParts } : {}),
    ...(bestResult ? { bestResult } : {}),
  };
}

export function mergeCampaignRecord(previous: unknown, incoming: CampaignRecord): CampaignRecord {
  const next = decodeCampaignRecord(incoming);
  if (previous === undefined) return next;
  const before = decodeCampaignRecord(previous);
  if (before.key !== next.key) throw Error(campaignNotebookCopy().mismatchedVersions);
  const score = betterCampaignScore(before, next);
  return decodeCampaignRecord({
    ...before,
    completed: before.completed || next.completed,
    attempts: Math.max(before.attempts, next.attempts),
    hintsUsed: Math.max(before.hintsUsed, next.hintsUsed),
    bestParts: score.bestParts,
    bestResult: score.bestResult,
  });
}
