import { missionRevision as hashMissionRules, MISSION_CONTRACT_VERSION } from './machine-mission-identity.ts';
import { getLevel, isLevel } from './machine-levels.ts';
import { missionSolverVersion } from './machine-mission-solver-version.ts';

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
    identity.missionId === -1 ||
    !isLevel(identity.missionId) ||
    typeof identity.missionRevision !== 'string' ||
    !/^[a-f0-9]{64}$/.test(identity.missionRevision) ||
    typeof identity.solverVersion !== 'string' ||
    !/^kinetic-(?:planck|rapier3d)-[a-zA-Z0-9.-]{1,100}$/.test(identity.solverVersion)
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
  const current = await currentMissionProgressIdentity(missionId);
  if (!current) return 'invalid';
  if (identity === undefined) return 'legacy';
  const saved = decodeMissionProgressIdentity(identity);
  if (!saved || saved.missionId !== missionId) return 'invalid';
  return saved.missionRevision === current.missionRevision && saved.solverVersion === current.solverVersion
    ? 'current'
    : 'historical';
}

export async function currentMissionProgressIdentity(missionId: number): Promise<MissionProgressIdentity | undefined> {
  if (!isLevel(missionId) || missionId === -1) return;
  const level = getLevel(missionId);
  if (!level) return;
  const revision = await hashMissionRules({ level, solution: [] });
  return {
    schemaVersion: MISSION_CONTRACT_VERSION,
    missionId,
    missionRevision: revision,
    solverVersion: missionSolverVersion(level),
  };
}
