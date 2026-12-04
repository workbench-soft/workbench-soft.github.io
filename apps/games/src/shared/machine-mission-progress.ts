import { authoredMissionContract, MISSION_CONTRACT_VERSION } from './machine-mission-contract.ts';
import { isLevel } from './machine-levels.ts';

export type MissionProgressIdentity = Readonly<{
  schemaVersion: typeof MISSION_CONTRACT_VERSION;
  missionId: number;
  missionRevision: string;
  solverVersion: string;
}>;

export type MissionProgressCompatibility = 'current' | 'historical' | 'legacy' | 'invalid';

export function decodeMissionProgressIdentity(value: unknown): MissionProgressIdentity | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const identity = value as MissionProgressIdentity;
  if (
    identity.schemaVersion !== MISSION_CONTRACT_VERSION ||
    !Number.isSafeInteger(identity.missionId) ||
    identity.missionId > -2 ||
    !isLevel(identity.missionId) ||
    typeof identity.missionRevision !== 'string' ||
    !/^[a-f0-9]{64}$/.test(identity.missionRevision) ||
    typeof identity.solverVersion !== 'string' ||
    !/^kinetic-planck-[a-zA-Z0-9.-]{1,100}$/.test(identity.solverVersion)
  )
    return;
  const { schemaVersion, missionId, missionRevision, solverVersion } = identity;
  return { schemaVersion, missionId, missionRevision, solverVersion };
}

// A legacy win has no known revision. Preserve its historical completion
// credit; never infer current-solver verification from an old numeric ID.
export async function missionProgressCompatibility(
  missionId: number,
  identity: unknown,
): Promise<MissionProgressCompatibility> {
  const current = await authoredMissionContract(missionId);
  if (!current) return 'invalid';
  if (identity === undefined) return 'legacy';
  const saved = decodeMissionProgressIdentity(identity);
  if (!saved || saved.missionId !== missionId) return 'invalid';
  return saved.missionRevision === current.missionRevision && saved.solverVersion === current.solverVersion
    ? 'current'
    : 'historical';
}

export async function currentMissionProgressIdentity(missionId: number): Promise<MissionProgressIdentity | undefined> {
  const contract = await authoredMissionContract(missionId);
  if (!contract) return;
  const { schemaVersion, missionRevision, solverVersion } = contract;
  return { schemaVersion, missionId, missionRevision, solverVersion };
}
