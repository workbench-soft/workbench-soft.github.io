import { BLUEPRINT_SCHEMA_VERSION, PLANAR_SCHEMA_VERSION } from './machine-blueprint-schema.ts';
import { copyPartGroup, groupFields } from './machine-part-groups.ts';
import { copyLink } from './machine-wire-roles.ts';
import { copyPart } from './machine-part-settings.ts';
import { isRoomBlueprint } from './machine-room-record.ts';
import { isLevel } from './machine-levels.ts';
import { isCommandId } from './machine-edit-envelope.ts';
import { decodeMissionProgressIdentity, type MissionProgressIdentity } from './machine-mission-progress.ts';
import type { Blueprint } from './machine.ts';
import { spaceFields } from './machine-space.ts';

export const BACKUP_BYTES = 256 * 1024;
export type BlueprintBackup = {
  schemaVersion: 1;
  catalogVersion: 1;
  name: string;
  savedAt: number;
  level: number;
  design: Blueprint;
  projectId?: string;
  mission?: MissionProgressIdentity;
};

export function decodeBackup(value: unknown): BlueprintBackup {
  if (!value || typeof value !== 'object') throw new Error('Invalid blueprint backup');
  const b = value as BlueprintBackup;
  if (
    b.schemaVersion !== 1 ||
    b.catalogVersion !== 1 ||
    typeof b.name !== 'string' ||
    !b.name.trim() ||
    b.name.length > 80 ||
    !Number.isSafeInteger(b.savedAt) ||
    b.savedAt < 0 ||
    b.savedAt > 8640000000000000 ||
    !isLevel(b.level) ||
    !isRoomBlueprint(b.design) ||
    (b.projectId !== undefined && !isCommandId(b.projectId)) ||
    (b.mission !== undefined && (!decodeMissionProgressIdentity(b.mission) || b.mission.missionId !== b.level))
  ) {
    throw new Error('Invalid blueprint backup');
  }
  // Whitelist portable fields. No room credentials, receipts, live state or victory.
  const parts = b.design.parts.map(copyPart);
  const links = b.design.links.map(copyLink);
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name: b.name.trim(),
    savedAt: b.savedAt,
    level: b.level,
    design: { parts, links, ...groupFields(b.design.groups?.map(copyPartGroup)), ...spaceFields(b.design.space) },
    ...(b.projectId === undefined ? {} : { projectId: b.projectId }),
    ...(b.mission === undefined ? {} : { mission: decodeMissionProgressIdentity(b.mission)! }),
  };
}

export function parseBackup(raw: string) {
  if (new TextEncoder().encode(raw).length > BACKUP_BYTES) throw new Error('Blueprint file too large');
  return decodeBackup(JSON.parse(raw));
}

/** Portable backups have their own version; the fork endpoint expects the design schema version. */
export function blueprintForkPayload(backup: BlueprintBackup) {
  const { catalogVersion, level, design } = backup;
  return {
    schemaVersion: design.space === 'spatial' ? BLUEPRINT_SCHEMA_VERSION : PLANAR_SCHEMA_VERSION,
    catalogVersion,
    level,
    design,
  };
}
