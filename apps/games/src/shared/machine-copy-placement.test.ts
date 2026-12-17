import { describe, expect, it } from 'vitest';
import type { Blueprint, Part } from './machine.ts';
import { clearCopyParts } from './machine-copy-placement.ts';
import { constructionBlocker } from './machine-construction-blocker.ts';

const ball = (id: string, x: number, y = 0): Part => ({ id, kind: 'ball', x, y, a: 0 });
const scene = (parts: Part[]): Blueprint => ({ parts, links: [] });

describe('Collision-free copy placement', () => {
  it('preserves a requested clear position and never mutates the original parts', () => {
    const design = scene([ball('a', 0)]);
    const copies = [ball('copy', 60)];
    expect(clearCopyParts(design, copies)).toEqual(copies);
    const occupied = [ball('copy', 24, 24)];
    const placed = clearCopyParts(design, occupied)!;
    expect(placed).toHaveLength(1);
    expect(placed[0]).not.toEqual(occupied[0]);
    expect(Math.hypot(placed[0].x, placed[0].y)).toBeGreaterThanOrEqual(43);
    expect(occupied).toEqual([ball('copy', 24, 24)]);
    expect(design).toEqual(scene([ball('a', 0)]));
  });

  it('translates a complete copy rigidly, preserving its settings and depth', () => {
    const design = { ...scene([ball('a', 0), ball('b', 100)]), space: 'spatial' as const };
    const copies = [ball('copy-a', 0), { ...ball('copy-b', 100), z: 8, a: 0.2 }];
    const placed = clearCopyParts(design, copies)!;
    expect(placed).toHaveLength(2);
    expect(constructionBlocker(design, placed)).toBeUndefined();
    expect(placed[1].x - placed[0].x).toBe(100);
    expect(placed[1].y - placed[0].y).toBe(0);
    expect(placed[1]).toMatchObject({ id: 'copy-b', z: 8, a: 0.2 });
  });

  it('refuses to reproduce an already penetrating fragment even in an empty scene', () => {
    expect(clearCopyParts(scene([]), [ball('a', 0), ball('b', 5)])).toBeUndefined();
  });

  it('fits 100 successive collision-free duplicates from the normal editor centre', () => {
    const design = scene([ball('ball-0', 480, 270)]);
    for (let i = 1; i < 100; i++) {
      const previous = design.parts.at(-1)!;
      const placed = clearCopyParts(design, [ball(`ball-${i}`, previous.x + 24, previous.y + 24)]);
      expect(placed).toHaveLength(1);
      const copy = placed![0];
      for (const part of design.parts) expect(Math.hypot(copy.x - part.x, copy.y - part.y)).toBeGreaterThanOrEqual(43);
      design.parts.push(copy);
    }
    expect(design.parts).toHaveLength(100);
  });
});
