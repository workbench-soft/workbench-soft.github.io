import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { activeSignals } from './machine-signals.ts';
import { applyEdit } from './machine-commands.ts';
import { replayRun } from './machine-replay.ts';

describe('Triggered hamster wheel', () => {
  it('starts and stops on electrical transitions and replays exactly', () => {
    const design: Blueprint = {
      parts: [part('clock', 'clock', 100, 100), part('hamster', 'switchedHamster', 400, 300)],
      links: [],
    };
    expect(applyEdit(design, -1, { t: 'link', from: 'clock', to: 'hamster' }, () => 'wire')).toBe(true);
    const live = bodies(design);
    for (let i = 0; i < 30; i++) step(live, design.links);
    expect(live[1].spin).toBeCloseTo(-3.2);
    expect(activeSignals(live)).toContain('hamster');
    step(live, design.links);
    expect(live[1].spin).toBe(0);
    expect(activeSignals(live)).not.toContain('hamster');
    expect(replayRun(design, -1, 31)).toEqual(live);
    const angle = live[1].a;
    for (let i = 0; i < 29; i++) step(live, design.links);
    expect(live[1].a).toBe(angle);
    step(live, design.links);
    expect(live[1].spin).toBeCloseTo(-3.2);
  });

  it('preserves the old always-on hamster but leaves an unwired switched hamster stationary', () => {
    const live = bodies({
      parts: [part('old', 'hamster', 100, 300), part('new', 'switchedHamster', 400, 300)],
      links: [],
    });
    for (let i = 0; i < 60; i++) step(live, []);
    expect(live[0].spin).toBeCloseTo(-3.2);
    expect(live[1].spin).toBe(0);
    expect(live[1].a).toBe(0);
  });
});
