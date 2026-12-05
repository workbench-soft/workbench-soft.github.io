import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { applySwitchEvent } from './machine-run-switch-events.ts';
import { activeSignals } from './machine-signals.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';

function circuit(): Blueprint {
  const design: Blueprint = {
    parts: [part('button', 'manualButton', 100, 100), part('wheel', 'switchedWheel', 300, 100)],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'button', to: 'wheel' }, () => 'wire')).toBe(true);
  return design;
}

describe('Authoritative pulse button', () => {
  it('starts low and automatically releases after exactly six HIGH ticks', () => {
    const design = circuit();
    const live = bodies(design);
    step(live, design.links);
    expect(activeSignals(live)).toEqual([]);
    expect(isPart({ ...design.parts[0], switchOn: true })).toBe(false);
    expect(applySwitchEvent(live, { tick: 1, partId: 'button', on: true })).toBe(true);
    expect(activeSignals(live)).toEqual([]);
    for (let tick = 0; tick < 6; tick++) {
      step(live, design.links);
      expect(activeSignals(live)).toContain('wheel');
      expect(live[1].spin).toBe(-2.4);
    }
    step(live, design.links);
    expect(activeSignals(live)).toEqual([]);
    expect(live[1].spin).toBe(0);
    expect(activeSignals(bodies(design))).toEqual([]);
  });

  it('restarts a pulse on a repeated press and rejects release or nonbutton targets', () => {
    const design = circuit();
    const live = bodies(design);
    applySwitchEvent(live, { tick: 0, partId: 'button', on: true });
    for (let tick = 0; tick < 3; tick++) step(live, design.links);
    expect(applySwitchEvent(live, { tick: 3, partId: 'button', on: false })).toBe(false);
    expect(applySwitchEvent(live, { tick: 3, partId: 'wheel', on: true })).toBe(false);
    applySwitchEvent(live, { tick: 3, partId: 'button', on: true });
    for (let tick = 0; tick < 6; tick++) {
      step(live, design.links);
      expect(activeSignals(live)).toContain('wheel');
    }
    step(live, design.links);
    expect(activeSignals(live)).toEqual([]);
    const disconnected = bodies(design);
    applySwitchEvent(disconnected, { tick: 0, partId: 'button', on: true });
    step(disconnected, []);
    expect(activeSignals(disconnected)).toEqual(['button']);
    expect(disconnected[1].spin).toBe(0);
  });

  it('replays exact pulse expiry and repeated presses at every paused boundary', () => {
    const design = circuit();
    const live = bodies(design);
    const events = [0, 3, 12].map((tick) => ({ tick, partId: 'button', on: true }));
    for (let tick = 0; tick <= 20; tick++) {
      if (tick) step(live, design.links);
      for (const event of events.filter((item) => item.tick === tick)) applySwitchEvent(live, event);
      const restored = replayRun(
        design,
        -1,
        tick,
        events.filter((event) => event.tick <= tick),
      );
      expect(restored).toEqual(live);
      expect(activeSignals(restored)).toEqual(activeSignals(live));
    }
    expect(() => replayRun(design, -1, 1, [{ tick: 0, partId: 'button', on: false }])).toThrow(
      'Invalid run switch target',
    );
  });
});
