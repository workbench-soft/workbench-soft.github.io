import { describe, expect, it } from 'vitest';
import { Drawing, HEIGHT, WIDTH } from '../shared/canvas.ts';
import { shapePoints } from './shapes.ts';

describe('shapePoints', () => {
  it('draws a line from start to end', () => {
    expect(shapePoints('line', 10, 20, 30, 40)).toEqual([10, 20, 30, 40]);
  });

  it('closes a rectangle on its first corner', () => {
    expect(shapePoints('rectangle', 10, 20, 30, 40)).toEqual([10, 20, 30, 20, 30, 40, 10, 40, 10, 20]);
  });

  it('keeps a circle inside its drag box and closes it', () => {
    const p = shapePoints('circle', 100, 100, 300, 200);
    expect(p.slice(0, 2)).toEqual(p.slice(-2));
    for (let i = 0; i < p.length; i += 2) {
      expect(p[i]).toBeGreaterThanOrEqual(100);
      expect(p[i]).toBeLessThanOrEqual(300);
      expect(p[i + 1]).toBeGreaterThanOrEqual(100);
      expect(p[i + 1]).toBeLessThanOrEqual(200);
    }
  });

  it('keeps each point on the grid', () => {
    const p = shapePoints('circle', -50, -50, WIDTH + 50, HEIGHT + 50);
    expect(Math.min(...p)).toBe(0);
    expect(Math.max(...p.filter((_, i) => i % 2 === 0))).toBe(WIDTH);
  });

  it('draws an arrow with its head at the end', () => {
    const p = shapePoints('arrow', 100, 300, 500, 300);
    expect(p.slice(0, 4)).toEqual([100, 300, 500, 300]);
    expect(p).toHaveLength(10);
    expect(p[4]).toBeLessThan(500);
  });

  it('snaps a line to 45 degrees and a box to a square with Shift', () => {
    const line = shapePoints('line', 0, 0, 100, 90, { snap: true });
    expect(line[2]).toBe(line[3]);
    const square = shapePoints('rectangle', 10, 10, 110, 60, { snap: true });
    expect(square.slice(4, 6)).toEqual([110, 110]);
  });

  it('draws from the centre with Alt', () => {
    expect(shapePoints('rectangle', 100, 100, 150, 120, { centre: true }).slice(0, 2)).toEqual([50, 80]);
  });

  it('lands in a drawing as one stroke', () => {
    const d = new Drawing();
    expect(d.apply({ k: 's', id: 1, c: '#000000', w: 10, p: shapePoints('circle', 0, 0, 80, 80) })).toBe(true);
    expect(d.actions).toHaveLength(1);
  });
});
