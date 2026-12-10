import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { partEnds, stretchDirection } from './part-stretch-handle.ts';
import { stretchedPart } from './part-stretch-drag.ts';
import { settingLabel, shapeCopy } from './genre-shape-copy.ts';
import { instanceParameters } from '../shared/machine-instance-parameters.ts';

describe('G13 stretch handles', () => {
  const beam: Part = { id: 'beam', kind: 'beam', x: 100, y: 50, a: 0 };

  it('puts the handles on the ends of the long axis', () => {
    expect(partEnds(beam)).toEqual([
      { x: 25, y: 50 },
      { x: 175, y: 50 },
    ]);
    const wall: Part = { id: 'wall', kind: 'wall', x: 0, y: 0, a: 0 };
    expect(stretchDirection(wall)).toEqual({ x: -0, y: 1 });
    expect(partEnds({ ...wall, size: 300 })[1]).toEqual({ x: 0, y: 150 });
  });

  it('keeps the far end in place and snaps the length to the grid', () => {
    const next = stretchedPart(beam, { x: 25, y: 50 }, { x: 1, y: 0 }, { x: 327, y: 80 });
    expect(next.size).toBe(300);
    expect(partEnds(next)[0]).toEqual({ x: 25, y: 50 });
    const short = stretchedPart(beam, { x: 175, y: 50 }, { x: -1, y: 0 }, { x: 170, y: 50 });
    expect(short.size).toBe(40);
    expect(partEnds(short)[1].x).toBeCloseTo(175);
  });

  it('labels the shape settings in every language', () => {
    const [size, flip] = instanceParameters('ramp');
    expect(settingLabel(size, 'ru')).toBe('Длина (px)');
    expect(settingLabel(flip, 'ja')).toBe('反転');
    expect(shapeCopy('de').applied).toContain('{length}');
  });
});
