import { isPart, LIMIT, WORLD, type Blueprint, type Link } from './machine.ts';

export const BLUEPRINT_SCHEMA_VERSION = 1;
export type BlueprintRecord = { schemaVersion: typeof BLUEPRINT_SCHEMA_VERSION; design: Blueprint };

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isLink(value: unknown, ids: Set<string>): value is Link {
  if (!isObject(value)) return false;
  const { id, from, to, length, type } = value;
  return (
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
    (type === undefined || type === 'wire' || type === 'gear' || type === 'belt')
  );
}

// Structural validation shared by persistence and import boundaries.
// Mission budgets and connection compatibility remain domain policy.
export function isBlueprint(value: unknown): value is Blueprint {
  if (!isObject(value) || !Array.isArray(value.parts) || !Array.isArray(value.links)) return false;
  if (value.parts.length > LIMIT || value.links.length > LIMIT || !value.parts.every(isPart)) return false;
  const ids = new Set(value.parts.map((p) => p.id));
  if (ids.size !== value.parts.length || !value.links.every((l) => isLink(l, ids))) return false;
  return new Set(value.links.map((l) => l.id)).size === value.links.length;
}

function snapshot(design: Blueprint): BlueprintRecord {
  return {
    schemaVersion: BLUEPRINT_SCHEMA_VERSION,
    design: {
      parts: design.parts.map(({ id, kind, x, y, a }) => ({ id, kind, x, y, a })),
      links: design.links.map(({ id, from, to, length, type }) =>
        type === undefined ? { id, from, to, length } : { id, from, to, length, type },
      ),
    },
  };
}

export function decodeBlueprintRecord(value: unknown): BlueprintRecord | undefined {
  if (!isObject(value) || value.schemaVersion !== BLUEPRINT_SCHEMA_VERSION || !isBlueprint(value.design)) return;
  return snapshot(value.design);
}

// Unversioned designs are explicitly migrated; an unknown version is never
// interpreted as legacy data, even if it also contains parts and links.
export function migrateBlueprint(value: unknown): BlueprintRecord | undefined {
  if (!isObject(value) || Object.hasOwn(value, 'schemaVersion') || !isBlueprint(value)) return;
  return snapshot(value);
}
