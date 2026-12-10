import { describe, expect, it } from 'vitest';
import { bodies, type Body, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { hasState } from './machine-part-state.ts';

function run(parts: Part[], ticks: number, links: Link[] = []) {
  const live: Body[] = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(live, links);
  return live;
}
const at = (live: Body[], id: string) => live.find((body) => body.id === id);
const wire = (from: string, to: string): Link => ({ id: `${from}-${to}`, from, to, length: 0, type: 'wire' });
const on = (id: string, x: number, y: number) => ({ ...part(id, 'manualSwitch', x, y), switchOn: true });
const floor = [part('floor', 'longBeam', 400, 400)];

describe('G02 launchers', () => {
  it('fires one ball on a HIGH input and kicks back', () => {
    const parts = [...floor, part('c', 'cannon', 300, 377), on('s', 120, 300)];
    const live = run(parts, 90, [wire('s', 'c')]);
    const shot = at(live, 'c-shot')!;
    expect(shot.kind).toBe('steel');
    expect(shot.x).toBeGreaterThan(420);
    expect(at(live, 'c')!.x).toBeLessThan(300);
    expect(hasState(live, 'c-shot', 'launched')).toBe(true);
    expect(live.filter((body) => body.id.endsWith('-shot'))).toHaveLength(1);
  });

  it('fires when a candle touches the touch-hole, not before', () => {
    expect(at(run([...floor, part('c', 'cannon', 300, 377)], 60), 'c-shot')).toBeUndefined();
    const live = run([...floor, part('c', 'cannon', 300, 377), part('candle', 'candle', 258, 372)], 60);
    expect(at(live, 'c-shot')).toBeDefined();
  });

  it('aims by the inspector elevation and marks what the shot hits', () => {
    const cannon = { ...part('c', 'cannon', 300, 377), launchAngle: 0, launchSpeed: 500 };
    const live = run([...floor, cannon, part('crate', 'crate', 520, 368), on('s', 120, 300)], 90, [wire('s', 'c')]);
    expect(hasState(live, 'crate', 'hit')).toBe(true);
    expect(hasState(live, 'c', 'hit')).toBe(false);
  });

  it('fires a toy gun when its rope goes taut', () => {
    const parts = [part('g', 'toyGun', 300, 200), part('b', 'ball', 300, 240)];
    const rope: Link = { id: 'r', from: 'g', to: 'b', length: 80, type: 'rope' };
    expect(at(run(parts, 60), 'g-shot')).toBeUndefined();
    const live = run(parts, 60, [rope]);
    expect(at(live, 'g-shot')?.kind).toBe('marble');
    expect(at(live, 'g-shot')!.x).toBeGreaterThan(340);
  });

  it('replays the shot from the same ticks', () => {
    const parts = [...floor, part('c', 'cannon', 300, 377), on('s', 120, 300)];
    const links = [wire('s', 'c')];
    const live = run(parts, 70, links);
    expect(at(run(parts, 70, links), 'c-shot')).toEqual(at(live, 'c-shot'));
  });
});

describe('G03 strikers', () => {
  it('punches out on HIGH and marks the crate it hits', () => {
    const base = [...floor, part('glove', 'springGlove', 250, 340), part('crate', 'crate', 330, 368)];
    expect(hasState(run(base, 60), 'crate', 'hit')).toBe(false);
    const live = run([...base, on('s', 120, 300)], 60, [wire('s', 'glove')]);
    expect(hasState(live, 'crate', 'hit')).toBe(true);
    expect(at(live, 'crate')!.x).toBeGreaterThan(340);
  });

  it('drops the hammer when its latch opens', () => {
    const base = [...floor, part('h', 'latchHammer', 300, 300), part('crate', 'crate', 340, 368)];
    const held = run(base, 90);
    expect(at(held, 'h')!.a).toBe(0);
    const live = run([...base, on('s', 120, 300)], 90, [wire('s', 'h')]);
    expect(at(live, 'h')!.a).toBeGreaterThan(0.2);
    expect(hasState(live, 'crate', 'hit')).toBe(true);
  });
});
