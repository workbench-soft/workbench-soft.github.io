import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { LIMIT, WORLD, type Blueprint } from './machine.ts';
import { translation, translationParts } from '../../worker/machine-translate-fixture.ts';

describe('Atomic part translation', () => {
  it('moves all 240 targets by one delta while preserving IDs, angles, settings and links', () => {
    const parts = translationParts(LIMIT);
    parts[0] = { ...parts[0], kind: 'gearDrive', driveSpeed: 4 };
    parts[1] = { ...parts[1], kind: 'adjustableTimer', delayTicks: 120 };
    parts[2] = { ...parts[2], kind: 'manualSwitch', switchOn: true };
    const links = [{ id: 'wire', from: parts[2].id, to: parts[1].id, type: 'wire' as const, length: 0 }];
    const design: Blueprint = { parts, links };
    const before = structuredClone(parts);
    const edit = translation(parts);
    expect(applyEdit(design, -1, edit)).toBe(true);
    expect(design.parts).toEqual(before.map((part) => ({ ...part, x: part.x + 10, y: part.y - 5 })));
    expect(design.links).toBe(links);
    expect(edit.bases).toEqual(before);
  });

  it('preserves unselected parts and refuses any stale, missing, locked or out-of-bounds member atomically', () => {
    const changes = [
      (design: Blueprint) => {
        design.parts[2].x++;
      },
      (design: Blueprint) => {
        design.parts.pop();
      },
      (design: Blueprint, edit: ReturnType<typeof translation>) => {
        design.parts[2].id = edit.bases[2].id = 'challenge-fixed';
      },
      (design: Blueprint, edit: ReturnType<typeof translation>) => {
        design.parts[2].x = edit.bases[2].x = WORLD;
      },
    ];
    for (const change of changes) {
      const design: Blueprint = { parts: translationParts(), links: [] };
      const edit = translation(design.parts);
      change(design, edit);
      const before = structuredClone(design);
      expect(applyEdit(design, -1, edit)).toBe(false);
      expect(design).toEqual(before);
    }
    const design: Blueprint = { parts: translationParts(4), links: [] };
    const untouched = design.parts[3];
    untouched.x += 80;
    expect(applyEdit(design, -1, translation(design.parts.slice(0, 3)))).toBe(true);
    expect(design.parts[3]).toBe(untouched);
  });

  it('compares settings as part of the base and retains the existing mission settings restriction', () => {
    const parts = [{ ...translationParts(1)[0], kind: 'gearDrive' as const, driveSpeed: 4 }];
    const design: Blueprint = { parts, links: [] };
    const edit = translation(parts);
    expect(applyEdit(design, 0, edit)).toBe(false);
    parts[0].driveSpeed = 5;
    const before = structuredClone(design);
    expect(applyEdit(design, -1, edit)).toBe(false);
    expect(design).toEqual(before);
  });

  it('accepts common world-edge movement, including negative coordinates, and rejects a no-op', () => {
    const parts = [{ ...translationParts(1)[0], x: -WORLD, y: WORLD }];
    const design: Blueprint = { parts, links: [] };
    expect(applyEdit(design, -1, translation(parts, 2 * WORLD, -2 * WORLD))).toBe(true);
    expect(design.parts[0]).toMatchObject({ x: WORLD, y: -WORLD });
    const before = structuredClone(design);
    expect(applyEdit(design, -1, translation(design.parts, 0, 0))).toBe(false);
    expect(applyEdit(design, -1, translation(design.parts, Number.MIN_VALUE, 0))).toBe(false);
    expect(design).toEqual(before);
  });
});
