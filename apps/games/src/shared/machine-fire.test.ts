import { describe, expect, it } from 'vitest';
import { bodies, type Body, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { fireMark, fireMarks } from './machine-fire-state.ts';
import { blastsOf } from './machine-blast-log.ts';
import { PARTS } from './machine.ts';
import { hasState, partStates } from './machine-part-state.ts';
import { hasSignal } from './machine-signal-graph.ts';

function run(parts: Part[], ticks: number, links: Link[] = []) {
  const live: Body[] = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(live, links);
  return live;
}

const at = (live: Body[], id: string) => live.find((body) => body.id === id)!;

describe('G01 fire and blasts', () => {
  it('lights a candle at the start and spreads only by touch', () => {
    const live = run([part('c', 'candle', 200, 400), part('f', 'fuse', 275, 378), part('far', 'fuse', 600, 375)], 30);
    expect(fireMark(live, 'c')).toBe('burning');
    expect(fireMark(live, 'f')).toBe('burning');
    expect(fireMark(live, 'far')).toBeUndefined();
  });

  it('runs a fuse to its end, then fires the dynamite there', () => {
    const parts = [
      part('c', 'candle', 200, 400),
      part('f', 'fuse', 275, 378),
      part('d', 'dynamite', 350, 366),
      part('floor', 'beam', 440, 400),
      part('crate', 'crate', 440, 368),
    ];
    const live = run(parts, 400);
    expect(fireMark(live, 'f')).toBe('spent');
    expect(fireMark(live, 'd')).toBe('broken');
    expect(blastsOf(live).map((blast) => blast.id)).toEqual(['d']);
    expect(fireMark(live, 'crate')).toBe('broken');
    expect(partStates(live, 'd').toSorted()).toEqual(['broken', 'exploded', 'lit']);
    expect(hasState(live, 'f', 'lit') && !hasState(live, 'f', 'burning')).toBe(true);
    expect(hasState(live, 'c', 'burning')).toBe(true);
  });

  it('explodes dynamite from a detonator signal', () => {
    const parts = [part('det', 'detonator', 200, 500), part('w', 'ball', 200, 430), part('d', 'dynamite', 500, 480)];
    const live = run(parts, 120, [{ id: 'w1', from: 'det', to: 'd', length: 0, type: 'wire' }]);
    expect(fireMark(live, 'd')).toBe('broken');
  });

  it('explodes nitro on a hard landing only', () => {
    const drop = run([part('n', 'nitro', 300, 100), part('floor', 'beam', 300, 560)], 120);
    expect(fireMark(drop, 'n')).toBe('broken');
    const rest = run([part('n', 'nitro', 300, 527), part('floor', 'beam', 300, 560)], 120);
    expect(fireMark(rest, 'n')).toBeUndefined();
  });

  it('breaks brick and wood by material and leaves steel whole', () => {
    const parts = [part('k', 'powderKeg', 300, 400), part('c', 'candle', 300, 448), part('b', 'brickPanel', 400, 400)];
    const live = run([...parts, part('p', 'plankWall', 200, 400), part('s', 'beam', 300, 300)], 120);
    expect(fireMark(live, 'b')).toBe('broken');
    expect(fireMark(live, 'p')).toBe('broken');
    expect(fireMark(live, 's')).toBeUndefined();
  });

  it('pushes a lit rocket along its nose', () => {
    const live = run([part('r', 'rocket', 300, 470), part('c', 'candle', 300, 520)], 80);
    expect(fireMark(live, 'r')).toBe('burning');
    expect(at(live, 'r').y).toBeLessThan(400);
  });

  it('flies a lit rocket through a sensor beam and lights a fuse it brushes', () => {
    const base = [part('r', 'rocket', 300, 470), part('c', 'candle', 300, 520)];
    expect(hasSignal(run([...base, part('s', 'sensor', 300, 330)], 80), 's')).toBe(true);
    expect(fireMark(run([...base, part('f', 'fuse', 385, 300)], 80), 'f')).toBe('burning');
  });

  it('replays the same marks and poses', () => {
    const parts = [part('c', 'candle', 200, 400), part('f', 'fuse', 275, 378), part('d', 'dynamite', 350, 366)];
    const a = run(parts, 300);
    const b = run(parts, 300);
    expect(fireMarks(a)).toEqual(fireMarks(b));
    expect(a.map(({ x, y }) => [x, y])).toEqual(b.map(({ x, y }) => [x, y]));
  });

  it('keeps every fire part in the Power category', () => {
    for (const kind of ['candle', 'match', 'fuse', 'flint', 'dynamite', 'powderKeg', 'nitro', 'rocket'] as const) {
      expect(PARTS[kind].category).toBe('Power');
    }
  });
});
