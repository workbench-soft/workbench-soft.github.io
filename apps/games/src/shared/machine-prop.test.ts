import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { hasState } from './machine-part-state.ts';
import { PIPE_PARTS } from './machine-pipe-catalog.ts';
import { PROP_PARTS } from './machine-prop-catalog.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { scatterUnit } from './machine-prop-impact.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number, extra: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a: 0,
  ...extra,
});
function run(parts: Part[], ticks: number, links: Link[] = []) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const find = (items: ReturnType<typeof bodies>, id: string) => items.find((item) => item.id === id)!;

describe('G04 pipes, containers and props', () => {
  it('keeps every G04 part inside its physical bounds', () => {
    for (const spec of [...Object.values(PIPE_PARTS), ...Object.values(PROP_PARTS)])
      expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('stretches pipe walls with the pipe', () => {
    const spec = shapedSpec({ kind: 'pipeStraight', size: 320 });
    expect(spec.w).toBe(320);
    expect(spec.fixtures?.map((box) => box.w)).toEqual([320, 320]);
  });

  it('turns a falling ball sideways through an elbow', () => {
    const parts = [at('elbow', 'pipeElbow', 400, 300, { a: Math.PI / 2 }), at('ball', 'ball', 400, 160)];
    const ball = find(run(parts, 90), 'ball');
    expect(ball.x).toBeLessThan(340);
  });

  it('pushes a ball fast along a rush pipe, and the other way when mirrored', () => {
    const ahead = find(run([at('pipe', 'rushPipe', 400, 300), at('ball', 'ball', 330, 300)], 40), 'ball');
    expect(ahead.x).toBeGreaterThan(470);
    const mirrored = [at('pipe', 'rushPipe', 400, 300, { flip: true }), at('ball', 'ball', 470, 300)];
    expect(find(run(mirrored, 40), 'ball').x).toBeLessThan(330);
  });

  it('breaks a vase under a falling ball and marks it broken', () => {
    const parts = [at('floor', 'longBeam', 400, 420), at('vase', 'vase', 400, 380), at('ball', 'ball', 400, 120)];
    const items = run(parts, 90);
    expect(hasState(items, 'vase', 'broken')).toBe(true);
    const calm = run([at('floor', 'longBeam', 400, 420), at('vase', 'vase', 400, 380)], 90);
    expect(hasState(calm, 'vase', 'broken')).toBe(false);
  });

  it('frees the ball inside a bird cage once a cannonball smashes it', () => {
    const cage = [at('cage', 'birdCage', 400, 300), at('bird', 'ball', 400, 300)];
    expect(find(run(cage, 120), 'bird').y).toBeLessThan(340);
    const items = run([...cage, at('shot', 'cannonball', 400, 40)], 120);
    expect(hasState(items, 'cage', 'broken')).toBe(true);
    expect(find(items, 'bird').y).toBeGreaterThan(400);
  });

  it('scatters rebounds by stable hashed angles', () => {
    expect(scatterUnit('bumper', 1)).toBe(scatterUnit('bumper', 1));
    expect(scatterUnit('bumper', 1)).not.toBe(scatterUnit('bumper', 2));
    const parts = [at('bumper', 'scatterBumper', 400, 400), at('ball', 'marble', 400, 200)];
    const first = find(run(parts, 90), 'ball');
    expect(find(run(parts, 90), 'ball').x).toBe(first.x);
    expect(Math.abs(first.x - 400)).toBeGreaterThan(5);
  });

  it('floats the billiard ball and speeds the super ball up', () => {
    expect(find(run([at('ball', 'billiardBall', 400, 300)], 120), 'ball').y).toBeCloseTo(300, 3);
    const floor = at('floor', 'longBeam', 400, 420);
    const bounce = (kind: Part['kind']) => {
      const items = bodies({ parts: [floor, at('ball', kind, 400, 200)], links: [] });
      let top = 0;
      for (let tick = 0; tick < 150; tick++) {
        step(items, []);
        if (tick > 40) top = Math.max(top, -find(items, 'ball').vy);
      }
      return top;
    };
    expect(bounce('superBall')).toBeGreaterThan(bounce('rubber'));
  });

  it('opens the trapdoor on a HIGH signal', () => {
    const parts = [
      at('door', 'trapdoor', 400, 300),
      at('ball', 'ball', 420, 270),
      at('switch', 'manualSwitch', 200, 300),
    ];
    expect(find(run(parts, 90), 'ball').y).toBeLessThan(300);
    const wire: Link = { id: 'w', from: 'switch', to: 'door', length: 200, type: 'wire' };
    const on = parts.map((part) => (part.id === 'switch' ? { ...part, switchOn: true } : part));
    expect(find(run(on, 90, [wire]), 'ball').y).toBeGreaterThan(360);
  });
});
