import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import { isTranslateParts, translatePartsSignature, type TranslateParts } from './machine-translate.ts';
import type { Blueprint, Part } from './machine.ts';
import { SPATIAL_DEPTH, type Quat } from './machine-space.ts';
import { partSignature } from './machine-part-settings.ts';
import { AUTHORED_LEVELS, authoredId } from './machine-authored-public.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';

const q: Quat = [0, 0.6, 0, 0.8];
const ball = (id: string, x: number, z: number): Part => ({ id, kind: 'ball', x, y: 200, a: 0, z, q });
const group = (): Blueprint => ({
  space: 'spatial',
  parts: [ball('a', 100, -100), ball('b', 200, 0), ball('c', 400, 100)],
  links: [],
});
const command = (parts: Part[], dz: number): TranslateParts => ({
  t: 'translate-parts',
  bases: structuredClone(parts),
  dx: 0,
  dy: 0,
  dz,
});

describe('S3D04 atomic group movement in depth', () => {
  it('moves all selected members in depth and preserves quaternion, relative pose and stationary parts', () => {
    const design = group();
    const before = structuredClone(design);
    const still = design.parts[2];
    expect(applyEdit(design, -1, command(design.parts.slice(0, 2), 24))).toBe(true);
    expect(design.parts).toEqual([
      { ...before.parts[0], z: -76 },
      { ...before.parts[1], z: 24 },
      before.parts[2],
    ]);
    expect(design.parts[2]).toBe(still);
  });

  it('rejects invalid depth, stale bases, collisions and planar depth commands atomically', () => {
    const design = group();
    const before = structuredClone(design);
    for (const dz of [NaN, Infinity, 2 * SPATIAL_DEPTH + 1]) {
      expect(isTranslateParts(command(design.parts, dz))).toBe(false);
    }
    expect(applyEdit(design, -1, command(design.parts, SPATIAL_DEPTH))).toBe(false);
    const stale = command(design.parts, 24);
    stale.bases[1].z = 1;
    expect(applyEdit(design, -1, stale)).toBe(false);
    expect(design).toEqual(before);
    const collision = group();
    collision.parts[2] = ball('c', 200, 100);
    const unchanged = structuredClone(collision);
    expect(applyEdit(collision, -1, command(collision.parts.slice(0, 2), 100))).toBe(false);
    expect(collision).toEqual(unchanged);
    const planar: Blueprint = { parts: [{ id: 'a', kind: 'ball', x: 100, y: 200, a: 0 }], links: [] };
    expect(applyEdit(planar, -1, command(planar.parts, 24))).toBe(false);
    expect(planar.parts[0].z).toBeUndefined();
  });

  it('rechecks spatial mission walls when only depth changes', () => {
    const index = AUTHORED_LEVELS.findIndex((level) => {
      return level.space === 'spatial' && resolveTerrain(level).terrain.some((piece) => piece.id === 'divider');
    });
    expect(index).toBeGreaterThanOrEqual(0);
    const wall = resolveTerrain(AUTHORED_LEVELS[index]).terrain.find((piece) => piece.id === 'divider')!;
    const part = { ...ball('a', wall.x, (wall.z ?? 0) + 100), y: wall.y };
    const design: Blueprint = { space: 'spatial', parts: [part], links: [] };
    expect(applyEdit(design, authoredId(index), command([part], -100))).toBe(false);
    expect(design.parts).toEqual([part]);
  });

  it('extends the durable signature without changing any planar fingerprint', async () => {
    const part: Part = { id: 'a', kind: 'ball', x: 100, y: 200, a: 0 };
    const edit: TranslateParts = { t: 'translate-parts', bases: [part], dx: 1, dy: 2 };
    expect(translatePartsSignature(edit)).toEqual([1, 2, [partSignature(part)]]);
    const envelope = {
      t: 'edit-command' as const,
      v: 1 as const,
      commandId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
      expectedRev: 2,
      edit,
    };
    const spatial = { ...envelope, edit: { ...edit, dz: 24 } };
    expect(parseEditEnvelope(spatial)).toEqual(spatial);
    expect(await editFingerprint(spatial)).not.toBe(await editFingerprint(envelope));
  });
});
