import { describe, expect, it } from 'vitest';
import { isBlueprint } from './machine-blueprint-schema.ts';
import { applyEdit } from './machine-commands.ts';
import { DEFAULT_PATH, drawnMesh, MAX_DRAWN_PARTS, pathFailure, type DrawnPath } from './machine-drawn-path.ts';
import { samePose } from './machine-edit-base.ts';
import { canAddPart } from './machine-inventory.ts';
import { copyPart } from './machine-part-settings.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { isPart, type Blueprint, type Part } from './machine.ts';

const chute = (id = 'chute', path: unknown = DEFAULT_PATH) =>
  ({ id, kind: 'drawnChute', x: 300, y: 300, z: 0, a: 0, q: [0, 0, 0, 1], path }) as Part;
const design = (parts: Part[], space?: 'spatial'): Blueprint => ({ parts, links: [], ...(space ? { space } : {}) });

const corner = (link: number): DrawnPath => [[0, 0, 0], [link, 0, 0], [link, 0, link]]; // prettier-ignore

describe('drawn chute part', () => {
  it('needs a path that makes a chute, and no other part takes one', () => {
    expect(isPart(chute())).toBe(true);
    expect(isPart({ ...chute(), path: undefined })).toBe(false);
    expect(isPart({ id: 'beam', kind: 'beam', x: 0, y: 0, a: 0, path: DEFAULT_PATH })).toBe(false);
    const bad: unknown[] = [[], [[0, 0, 0]], 'path', [[5, 0, 0], [100, 0, 0]], [[0, 0, 0], [NaN, 0, 0]], [[0, 0], [1, 1]]]; // prettier-ignore
    for (const path of bad) expect(isPart(chute('chute', path))).toBe(false);
    expect(
      isPart(
        chute(
          'chute',
          Array.from({ length: 17 }, (_, i) => [i * 100, 0, 0]),
        ),
      ),
    ).toBe(false);
  });

  it('tells a bend without room for its curve from a missing point', () => {
    expect(pathFailure(corner(100))).toBe('bend');
    expect(pathFailure(corner(200))).toBeUndefined();
    expect(pathFailure([[0, 0, 0], [100, 0, 0], [0, 0, 0]])).toBe('bend'); // prettier-ignore
    expect(pathFailure([[0, 0, 0]])).toBe('points');
  });

  it('centres the solid on the part and gives the part its real size', () => {
    const { half, vertices } = drawnMesh(DEFAULT_PATH)!;
    const xs = vertices.filter((_, i) => i % 3 === 0);
    expect(Math.min(...xs)).toBeCloseTo(-half[0], 3);
    expect(Math.max(...xs)).toBeCloseTo(half[0], 3);
    expect(shapedSpec(chute())).toMatchObject({ w: 2 * half[0], h: 2 * half[1] });
    expect(half[2]).toBeCloseTo(32, 3);
  });

  it('keeps the path through copies and tells two paths apart', () => {
    const copy = copyPart(chute());
    expect(copy.path).toEqual(DEFAULT_PATH);
    expect(copy.path).not.toBe(DEFAULT_PATH);
    expect(samePose(copy, chute())).toBe(true);
    expect(samePose(copy, chute('chute', [[0, 0, 0], [240, 61, 0]]))).toBe(false); // prettier-ignore
  });

  it('goes into a spatial design only', () => {
    const planar = design([]);
    expect(applyEdit(planar, -1, { t: 'put', part: chute() })).toBe(false);
    const spatial = design([], 'spatial');
    expect(applyEdit(spatial, -1, { t: 'put', part: chute() })).toBe(true);
    expect(isBlueprint(spatial)).toBe(true);
    expect(isBlueprint(design(spatial.parts))).toBe(false);
  });

  it('stops at the number of chutes the solver carries', () => {
    const full = Array.from({ length: MAX_DRAWN_PARTS }, (_, i) => chute('chute-' + i));
    expect(canAddPart(full.slice(1), -1, 'drawnChute')).toBe(true);
    expect(canAddPart(full, -1, 'drawnChute')).toBe(false);
    expect(canAddPart(full, -1, 'ball')).toBe(true);
    expect(isBlueprint(design(full, 'spatial'))).toBe(true);
    expect(isBlueprint(design([...full, chute('extra')], 'spatial'))).toBe(false);
  });
});
