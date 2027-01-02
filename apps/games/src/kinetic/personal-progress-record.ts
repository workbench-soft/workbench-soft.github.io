import { progressBackupCopy } from './progress-backup-copy.ts';
import { FIRST_CAMPAIGN, isLevel } from '../shared/machine-levels.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';
import { decodeMissionProgressIdentity, type MissionProgressIdentity } from '../shared/machine-mission-progress.ts';

export type CompletionSource = 'legacy-device' | 'observed-device' | 'room-credit' | 'imported-device';
export type CompletionVersion = { identity: MissionProgressIdentity; source: CompletionSource };
export const COMPLETION_VERSIONS = 100;
const sources: CompletionSource[] = ['imported-device', 'legacy-device', 'observed-device', 'room-credit'];
const strongest = (a: CompletionSource, b: CompletionSource) =>
  sources[Math.max(sources.indexOf(a), sources.indexOf(b))];

export type DeviceCompletion = {
  schemaVersion: 1;
  catalogVersion: 1;
  level: number;
  source: CompletionSource;
  versions?: CompletionVersion[];
};

export function deviceCompletion(level: number, source: CompletionSource): DeviceCompletion {
  if (!isLevel(level) || level === -1 || !sources.includes(source))
    throw new Error(progressBackupCopy().invalidMission);
  return { schemaVersion: 1, catalogVersion: 1, level, source };
}

export const completionVersionKey = (identity: MissionProgressIdentity) =>
  [identity.missionId, identity.missionRevision, identity.solverVersion].join(':');

export function decodeDeviceCompletion(value: unknown): DeviceCompletion {
  const entry = value as DeviceCompletion;
  if (!entry || entry.schemaVersion !== 1 || entry.catalogVersion !== 1)
    throw Error(progressBackupCopy().invalidMission);
  const decoded = deviceCompletion(entry.level, entry.source);
  if (entry.versions !== undefined) {
    if (!Array.isArray(entry.versions) || entry.versions.length > COMPLETION_VERSIONS)
      throw Error(progressBackupCopy().invalidVersions);
    const seen = new Set<string>();
    decoded.versions = entry.versions.map((version) => {
      const identity = decodeMissionProgressIdentity(version?.identity);
      if (!identity || identity.missionId !== entry.level || !sources.includes(version.source))
        throw Error(progressBackupCopy().invalidVersion);
      const key = completionVersionKey(identity);
      if (seen.has(key)) throw Error(progressBackupCopy().duplicateVersion);
      seen.add(key);
      return { identity, source: version.source };
    });
  }
  return decoded;
}

export function mergeDeviceCompletion(previous: unknown, incoming: DeviceCompletion): DeviceCompletion {
  const next = decodeDeviceCompletion(incoming);
  if (previous === undefined) return next;
  const before = decodeDeviceCompletion(previous);
  if (before.level !== next.level) throw Error(progressBackupCopy().mismatchedMission);
  const versions = new Map((before.versions ?? []).map((version) => [completionVersionKey(version.identity), version]));
  for (const version of next.versions ?? []) {
    const key = completionVersionKey(version.identity);
    const old = versions.get(key);
    versions.set(key, {
      identity: version.identity,
      source: old ? strongest(old.source, version.source) : version.source,
    });
  }
  return decodeDeviceCompletion({
    ...before,
    source: strongest(before.source, next.source),
    ...(versions.size ? { versions: [...versions.values()] } : {}),
  });
}

export function migrateDeviceHistory(raw: string | null): DeviceCompletion[] {
  if (raw === null) return [];
  const values: unknown = JSON.parse(raw);
  if (!Array.isArray(values) || values.length > 2000) throw new Error(progressBackupCopy().invalidLegacy);
  const levels = new Set<number>();
  for (const id of values) {
    if (typeof id !== 'number' || !Number.isSafeInteger(id)) continue;
    // The legacy training counter was one-based rather than the actual level ID.
    const level = id >= 1 && id < REMIX_START ? id + FIRST_CAMPAIGN - 1 : id;
    if (id === 0 || (id > 0 && id < REMIX_START && level >= REMIX_START)) continue;
    if (isLevel(level) && level !== -1) levels.add(level);
  }
  return [...levels].map((level) => deviceCompletion(level, 'legacy-device'));
}

/** The menu can show valid completions independently. Backups still require every entry to decode. */
export function campaignWins(rows: unknown[]) {
  const levels = new Set<number>();
  for (const row of rows) {
    try {
      levels.add(decodeDeviceCompletion(row).level);
    } catch {
      // Keep unrecognized entries on disk without granting credit.
    }
  }
  return levels;
}
