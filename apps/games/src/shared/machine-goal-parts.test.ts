import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';
import { activeSignals } from './machine-signals.ts';

function fall(kind: Kind, load: Kind) {
  const live = bodies({ parts: [part('target', kind, 480, 300), part('cargo', load, 480, 115)], links: [] });
  const events = [];
  let signalled = false;
  for (let tick = 0; tick < 135; tick++) {
    step(live, []);
    events.push(...drainSoundImpacts(live));
    signalled ||= activeSignals(live).includes('target');
  }
  return { cargo: live[1], events, signalled };
}

describe('W03 physical finish parts', () => {
  it('passes small cargo through the sizing slot and retains oversized cargo', () => {
    expect(fall('marbleSizer', 'marble').cargo.y).toBeGreaterThan(420);
    expect(fall('marbleSizer', 'ball').cargo.y).toBeLessThan(340);
  });

  it('weighs actual contacting cargo', () => {
    expect(fall('lightScale', 'ball').signalled).toBe(true);
    expect(fall('heavyScale', 'ball').signalled).toBe(false);
    expect(fall('heavyScale', 'weight').signalled).toBe(true);
  });

  it('keeps the instrument sound when a different material strikes it', () => {
    for (const [kind, material] of [
      ['finishBell', 'bell'],
      ['finishGong', 'gong'],
      ['squeakPad', 'squeak'],
    ] as const) {
      expect(fall(kind, 'crate').events.some((event) => event.id === 'target' && event.material === material)).toBe(
        true,
      );
    }
  });
});
