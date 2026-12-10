import { describe, expect, it } from 'vitest';
import { LIMIT, seed } from './machine.ts';
import { decodeBlueprintRecord, isBlueprint, migrateBlueprint } from './machine-blueprint-schema.ts';
import { isRoomBlueprint } from './machine-room-record.ts';

describe('Kinetic blueprint schema v1', () => {
  it('migrates legacy designs without changing IDs, ordering or geometry', () => {
    const design = seed();
    design.links.push({ id: 'spring-1', from: 'ball-1', to: 'ramp-1', length: 80 });
    const record = migrateBlueprint(design);
    expect(record).toEqual({ schemaVersion: 1, design });
    expect(decodeBlueprintRecord(JSON.parse(JSON.stringify(record)))).toEqual(record);
    expect(record?.design.parts[0]).not.toBe(design.parts[0]);
    expect(record?.design.links[0]).not.toBe(design.links[0]);
  });

  it('does not downgrade unsupported or malformed versions', () => {
    const design = seed();
    expect(decodeBlueprintRecord({ schemaVersion: 2, design })).toBeUndefined();
    expect(decodeBlueprintRecord({ schemaVersion: 3, design })).toBeUndefined();
    expect(decodeBlueprintRecord(design)).toBeUndefined();
    expect(migrateBlueprint({ ...design, schemaVersion: 2 })).toBeUndefined();
    expect(decodeBlueprintRecord({ schemaVersion: 1, design: null })).toBeUndefined();
  });

  it('rejects invalid coordinates, kinds, duplicates and sparse or oversized arrays', () => {
    const design = seed();
    const p = design.parts[0];
    for (const parts of [
      [{ ...p, x: Infinity }],
      [{ ...p, kind: 'unknown' }],
      [p, p],
      Array(1),
      Array.from({ length: LIMIT + 1 }, () => p),
    ]) {
      expect(isBlueprint({ parts, links: [] })).toBe(false);
    }
  });

  it('rejects invalid link endpoints, lengths, types and duplicate IDs', () => {
    const design = seed();
    const link = { id: 'link-1', from: 'ball-1', to: 'ramp-1', length: 20 };
    for (const links of [
      [{ ...link, to: 'missing' }],
      [{ ...link, to: link.from }],
      [{ ...link, length: NaN }],
      [{ ...link, length: -1 }],
      [{ ...link, type: 'unknown' }],
      [link, link],
      Array(1),
    ]) {
      expect(isBlueprint({ ...design, links })).toBe(false);
    }
    expect(isRoomBlueprint({ ...design, links: [link] })).toBe(true);
    expect(isRoomBlueprint).toBe(isBlueprint);
  });
});
