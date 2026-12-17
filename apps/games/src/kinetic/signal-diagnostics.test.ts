import { describe, expect, it } from 'vitest';
import { signalStatus } from './signal-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { Blueprint, Kind } from '../shared/machine.ts';

function status(kind: Kind, count: number, active: string[] = []) {
  const design: Blueprint = {
    parts: [part('target', kind, 300, 100), part('source', 'manualSwitch', 100, 100)],
    links: count ? [{ id: 'wire', from: 'source', to: 'target', type: 'wire', length: 0 }] : [],
  };
  return signalStatus({ design, selected: 'target', signals: new Set(active) });
}

describe('Electrical diagnosis', () => {
  it('reports the output state of a belt generator', () => {
    expect(status('beltGenerator', 0)).toBe('Signal: low');
    expect(status('beltGenerator', 0, ['target'])).toBe('Signal: high');
  });

  it('distinguishes unconnected, low and powered actuators', () => {
    expect(status('switchedWheel', 0)).toContain('disconnected');
    expect(status('switchedWheel', 1)).toContain('input low');
    expect(status('switchedWheel', 1, ['source', 'target'])).toContain('powered');
    expect(status('andGate', 1)).toContain('connect two inputs');
    expect(status('tickRegister', 0)).toContain('connect input');
    expect(status('sensor', 0, ['target'])).toContain('latched');
  });
});
