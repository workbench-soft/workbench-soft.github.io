import { blueprintForkPayload, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { matchesBlueprintMission } from '../shared/machine-blueprint-compatibility.ts';
import { forkRecord } from '../shared/machine-fork-design.ts';
import { localRunCopy } from './local-run-copy.ts';

/** Notice shown when the device falls behind the run. */
export const slowRunNotice = () => localRunCopy().slowRun;

export async function localRunCompatibility(backup: BlueprintBackup) {
  if (!(await matchesBlueprintMission(backup))) return localRunCopy().otherMission;
  if (!forkRecord(blueprintForkPayload(backup))) return localRunCopy().fixedParts;
}
