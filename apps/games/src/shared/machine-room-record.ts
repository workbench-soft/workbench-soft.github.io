import type { Blueprint } from './machine.ts';
import { isBlueprint as isRoomBlueprint } from './machine-blueprint-schema.ts';
import { isLevel, levelBlueprint, locked } from './machine-levels.ts';

export { isRoomBlueprint };

export type RoomRecord = {
  schemaVersion: 1;
  design: Blueprint;
  rev: number;
  level: number;
  won: boolean;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function isRoomRecord(value: unknown): value is RoomRecord {
  return (
    isObject(value) &&
    value.schemaVersion === 1 &&
    isRoomBlueprint(value.design) &&
    typeof value.rev === 'number' &&
    Number.isSafeInteger(value.rev) &&
    value.rev >= 0 &&
    isLevel(value.level) &&
    typeof value.won === 'boolean'
  );
}

function inferLevel(design: Blueprint): number {
  const required = levelBlueprint(-2).parts.filter((p) => locked(p.id));
  const fixed = design.parts.filter((p) => locked(p.id));
  if (!fixed.length) return -1;
  if (
    required.length === fixed.length &&
    required.every((p) =>
      fixed.some((q) => p.id === q.id && p.kind === q.kind && p.x === q.x && p.y === q.y && p.a === q.a),
    )
  )
    return -2;
  throw new Error('Cannot infer the saved Kinetic mission');
}

export function migrateRoomRecord(legacy: ReadonlyMap<string, unknown>): RoomRecord {
  if (
    !legacy.has('design') &&
    [...legacy.keys()].every((key) => key === 'won') &&
    (legacy.get('won') === undefined || legacy.get('won') === false)
  ) {
    return { schemaVersion: 1, design: levelBlueprint(-2), rev: 0, level: -2, won: false };
  }
  const design = legacy.get('design');
  if (!isRoomBlueprint(design)) throw new Error('Invalid saved Kinetic blueprint');
  const record = {
    schemaVersion: 1,
    design,
    rev: legacy.get('rev') ?? 0,
    level: legacy.get('level') ?? inferLevel(design),
    won: legacy.get('won') ?? false,
  };
  if (!isRoomRecord(record)) throw new Error('Invalid saved Kinetic room');
  if (record.level === -1 && record.won && !legacy.has('level')) throw new Error('Ambiguous saved Kinetic victory');
  return record;
}
