import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Body } from './machine.ts';
import { clearState, hasState, markState, partStates, stateSince } from './machine-part-state.ts';
import { beginEventTick } from './machine-physics-events.ts';

const design: Blueprint = { parts: [{ id: 'candle', kind: 'peg', x: 0, y: 0, a: 0 }], links: [] };
const tick = (live: Body[], count = 1) => {
  for (let i = 0; i < count; i++) beginEventTick(live);
};

describe('G14 part-state contract', () => {
  it('records the onset tick once and clears on demand', () => {
    const live = bodies(design);
    tick(live, 4);
    markState(live, 'candle', 'burning');
    tick(live, 3);
    markState(live, 'candle', 'burning');
    expect(stateSince(live, 'candle', 'burning')).toBe(4);
    expect(partStates(live, 'candle')).toEqual(['burning']);
    clearState(live, 'candle', 'burning');
    expect(hasState(live, 'candle', 'burning')).toBe(false);
    expect(hasState(bodies(design), 'candle', 'burning')).toBe(false);
  });
});
