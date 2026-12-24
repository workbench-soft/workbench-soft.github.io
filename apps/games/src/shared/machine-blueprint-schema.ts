import { copyPartGroup, groupFields, validPartGroups } from './machine-part-groups.ts';
import { copyLink, validNamedPort } from './machine-wire-roles.ts';
import { copyPart } from './machine-part-settings.ts';
import { MAX_DRAWN_PARTS } from './machine-drawn-path.ts';
import { isPart, LIMIT, WORLD, type Blueprint, type Link } from './machine.ts';
import { isHoistType } from './machine-hoist-rules.ts';
import { validRopeLength } from './machine-rope-rules.ts';
import { MAX_HOSE_LENGTH } from './machine-pneumatic-profile.ts';
import { isSpace, partsFitSpace, spaceFields, spaceOf } from './machine-space.ts';

/** Spatial designs write version 2. Planar ones keep writing 1, so older installs still read them. */
export const BLUEPRINT_SCHEMA_VERSION = 2;
export const PLANAR_SCHEMA_VERSION = 1;
export type BlueprintRecord = {
  schemaVersion: typeof PLANAR_SCHEMA_VERSION | typeof BLUEPRINT_SCHEMA_VERSION;
  design: Blueprint;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isLink(value: unknown, ids: Set<string>): value is Link {
  if (!isObject(value)) return false;
  const { id, from, to, length, type, targetPort } = value;
  return (
    validNamedPort(type, targetPort) &&
    typeof id === 'string' &&
    /^[a-zA-Z0-9-]{1,48}$/.test(id) &&
    typeof from === 'string' &&
    typeof to === 'string' &&
    from !== to &&
    ids.has(from) &&
    ids.has(to) &&
    typeof length === 'number' &&
    Number.isFinite(length) &&
    length >= 0 &&
    length <= 3 * WORLD &&
    (type === undefined ||
      type === 'wire' ||
      type === 'gear' ||
      type === 'belt' ||
      type === 'rack' ||
      (type === 'hose' && length >= 12 && length <= MAX_HOSE_LENGTH) ||
      type === 'weld' ||
      ((type === 'rope' || isHoistType(type)) && validRopeLength(length)))
  );
}

// Structural validation shared by persistence and import boundaries.
// Mission budgets and connection compatibility remain domain policy.
export function isBlueprint(value: unknown): value is Blueprint {
  if (!isObject(value) || !Array.isArray(value.parts) || !Array.isArray(value.links)) return false;
  if (value.parts.length > LIMIT || value.links.length > LIMIT) return false;
  if (value.space !== undefined && !isSpace(value.space)) return false;
  if (!partsFitSpace(value.parts as Blueprint['parts'], spaceOf(value as Blueprint))) return false;
  const ids = new Set<string>();
  let drawn = 0;
  for (const part of value.parts) {
    if (!isPart(part) || ids.has(part.id) || (part.path && ++drawn > MAX_DRAWN_PARTS)) return false;
    ids.add(part.id);
  }
  const linkIds = new Set<string>();
  for (const link of value.links) {
    if (!isLink(link, ids) || linkIds.has(link.id)) return false;
    linkIds.add(link.id);
  }
  return validPartGroups(value.groups, ids);
}

function versionFor(design: Blueprint): BlueprintRecord['schemaVersion'] {
  return spaceOf(design) === 'spatial' ? BLUEPRINT_SCHEMA_VERSION : PLANAR_SCHEMA_VERSION;
}

function snapshot(design: Blueprint): BlueprintRecord {
  return {
    schemaVersion: versionFor(design),
    design: {
      parts: design.parts.map(copyPart),
      links: design.links.map(copyLink),
      ...groupFields(design.groups?.map(copyPartGroup)),
      ...spaceFields(design.space),
    },
  };
}

export function decodeBlueprintRecord(value: unknown): BlueprintRecord | undefined {
  if (!isObject(value) || !isBlueprint(value.design)) return;
  // Each world reads only its own version: no silent upgrade or downgrade.
  if (value.schemaVersion !== versionFor(value.design)) return;
  return snapshot(value.design);
}

// Unversioned designs are explicitly migrated; an unknown version is never
// interpreted as legacy data, even if it also contains parts and links.
export function migrateBlueprint(value: unknown): BlueprintRecord | undefined {
  if (!isObject(value) || Object.hasOwn(value, 'schemaVersion') || !isBlueprint(value)) return;
  return snapshot(value);
}
