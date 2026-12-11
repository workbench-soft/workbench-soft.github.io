import { describe, expect, it } from 'vitest';
import { decodeBlueprintRecord, isBlueprint, migrateBlueprint } from './machine-blueprint-schema.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import { partSignature } from './machine-part-settings.ts';
import { isQuat, quatFromAngle, readsSpace, SPATIAL_DEPTH, SPACE_PROTOCOL } from './machine-space.ts';
import { spatialPart, toSpatial } from './machine-space-migrate.ts';
import { seed, type Blueprint, type Part } from './machine.ts';

const ball: Part = { id: 'ball-1', kind: 'ball', x: 10, y: 20, a: Math.PI / 2 };
const spatial = (part: Partial<Part>): Blueprint => ({ parts: [{ ...ball, ...part }], links: [], space: 'spatial' });
const backup = (design: Blueprint) => ({
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'x',
  savedAt: 1,
  level: -1,
  design,
});

describe('spatial data model (S3D01)', () => {
  it('keeps planar records on schema 1 with no space field', () => {
    const record = decodeBlueprintRecord({ schemaVersion: 1, design: seed() });
    expect(record?.schemaVersion).toBe(1);
    expect(record?.design).not.toHaveProperty('space');
    expect(migrateBlueprint(seed())?.schemaVersion).toBe(1);
  });

  it('writes spatial designs as schema 2 and reads them back', () => {
    const record = decodeBlueprintRecord({ schemaVersion: 2, design: spatial({ z: 30, q: [0, 0, 0, 2] }) });
    expect(record?.schemaVersion).toBe(2);
    expect(record?.design.space).toBe('spatial');
    expect(record?.design.parts[0]).toMatchObject({ z: 30, q: [0, 0, 0, 1] });
    expect(decodeBlueprintRecord({ schemaVersion: 1, design: spatial({ z: 1 }) })).toBeUndefined();
  });

  it('accepts z and q only in the spatial world', () => {
    expect(isBlueprint({ parts: [{ ...ball, z: 0 }], links: [] })).toBe(false);
    expect(isBlueprint({ parts: [{ ...ball, q: [0, 0, 0, 1] }], links: [], space: 'planar' })).toBe(false);
    expect(isBlueprint(spatial({ z: SPATIAL_DEPTH, q: [0, 0, 0, 1] }))).toBe(true);
    expect(isBlueprint({ ...seed(), space: 'volume' })).toBe(false);
  });

  it('rejects NaN, out of bounds depth and broken quaternions', () => {
    for (const part of [
      { z: Number.NaN },
      { z: SPATIAL_DEPTH + 1 },
      { q: [0, 0, 0] },
      { q: [0, 0, 0, 0] },
      { q: [0, Number.NaN, 0, 1] },
      { q: [0, 0, 0, 9] },
    ] as Partial<Part>[])
      expect(isBlueprint(spatial(part))).toBe(false);
  });

  it('carries space through backups and keeps planar backups unchanged', () => {
    expect(decodeBackup(backup(spatial({ z: 5 }))).design.space).toBe('spatial');
    expect(decodeBackup(backup(seed())).design).toEqual(seed());
  });

  it('moves a planar design to depth 0 with the angle as a turn around Z', () => {
    const moved = toSpatial({ parts: [ball], links: [] });
    expect(moved.space).toBe('spatial');
    expect(moved.parts[0].z).toBe(0);
    expect(moved.parts[0].q?.[2]).toBeCloseTo(Math.SQRT1_2);
    expect(moved.parts[0].q?.[3]).toBeCloseTo(Math.SQRT1_2);
    expect(isBlueprint(moved)).toBe(true);
    expect(toSpatial(moved)).toBe(moved);
    expect(spatialPart({ ...ball, q: [0, 2, 0, 0] }).q).toEqual([0, 1, 0, 0]);
    expect(isQuat(quatFromAngle(1.2))).toBe(true);
  });

  it('keeps planar signatures and hashes on their historical shape', async () => {
    expect(partSignature(ball)).toEqual(['ball-1', 'ball', 10, 20, Math.PI / 2]);
    expect(partSignature({ ...ball, z: 4 })).toEqual(['ball-1', 'ball', 10, 20, Math.PI / 2, { z: 4, q: null }]);
    const planar = { schemaVersion: 1 as const, design: seed(), rev: 0, level: -1, won: false };
    const marked = { ...planar, design: { ...seed(), space: 'planar' as const } };
    const volume = { ...planar, design: toSpatial(seed()) };
    expect(await blueprintHash(marked)).toBe(await blueprintHash(planar));
    expect(await blueprintHash(volume)).not.toBe(await blueprintHash(planar));
  });

  it('lets only clients that sent the space protocol into a spatial room', () => {
    expect(readsSpace(null, 'planar')).toBe(true);
    expect(readsSpace(null, 'spatial')).toBe(false);
    expect(readsSpace('0', 'spatial')).toBe(false);
    expect(readsSpace(String(SPACE_PROTOCOL), 'spatial')).toBe(true);
  });
});
