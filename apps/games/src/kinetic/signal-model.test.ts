import { describe, expect, it } from 'vitest';
import { signalStatus } from './signal-model.ts';
import type { Blueprint } from '../shared/machine.ts';

const design: Blueprint = {
  parts: [
    { id: 'gate', kind: 'notGate', x: 0, y: 0, a: 0 },
    { id: 'ball', kind: 'ball', x: 0, y: 0, a: 0 },
  ],
  links: [{ id: 'wire', from: 'sensor', to: 'gate', length: 0, type: 'wire' }],
};

describe('Signal status', () => {
  it('reports inverter input and output independently', () => {
    expect(signalStatus({ design, selected: 'gate', signals: new Set(['sensor']) })).toBe('Signal: waiting · input on');
    expect(signalStatus({ design, selected: 'gate', signals: new Set(['gate']) })).toBe('Signal: active · input off');
    expect(signalStatus({ design: { ...design, links: [] }, selected: 'gate', signals: new Set() })).toBe(
      'Signal: waiting · connect one input',
    );
  });

  it('hides status when no signal component is selected', () => {
    expect(signalStatus({ design, selected: '', signals: new Set() })).toBeNull();
    expect(signalStatus({ design, selected: 'ball', signals: new Set() })).toBeNull();
  });
});
