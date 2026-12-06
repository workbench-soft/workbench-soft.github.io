import { describe, expect, it } from 'vitest';
import { signalStatus } from './signal-model.ts';
import type { Blueprint } from '../shared/machine.ts';

const design: Blueprint = {
  parts: [{ id: 'timer', kind: 'timerSecond', x: 0, y: 0, a: 0 }],
  links: [{ id: 'wire', from: 'sensor', to: 'timer', type: 'wire', length: 0 }],
};

describe('Timing feedback', () => {
  it('distinguishes disconnected, low, pending and active output', () => {
    const status = (signals: string[], blueprint = design) =>
      signalStatus({ design: blueprint, selected: 'timer', signals: new Set(signals) });
    expect(status([], { ...design, links: [] })).toBe('Signal: connect input · 1 s');
    expect(status([])).toBe('Signal: input off · 1 s');
    expect(status(['sensor'])).toBe('Signal: timing · 1 s');
    expect(status(['sensor', 'timer'])).toBe('Signal: output on · 1 s');
  });
});
