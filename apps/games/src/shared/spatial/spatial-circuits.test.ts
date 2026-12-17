import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal, signalPath, wasSignalActive } from '../machine-signal-graph.ts';
import { bodies, type Blueprint, type Kind, type Link, type Part } from '../machine.ts';
import { applySwitchEvent } from '../machine-run-switch-events.ts';
import { beginEventTick, physicsEventTrace } from '../machine-physics-events.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const wire = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 0, type: 'wire' });
const at = (id: string, kind: Kind, x: number, y: number): Part => ({ id, kind, x, y, z: 100, a: 0 });
const cases = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
] as const;
const gates = [
  { kind: 'andGate', output: [false, false, false, true] },
  { kind: 'orGate', output: [false, true, true, true] },
  { kind: 'xorGate', output: [false, true, true, false] },
  { kind: 'nandGate', output: [true, true, true, false] },
  { kind: 'norGate', output: [true, false, false, false] },
  { kind: 'notGate', output: [true, true, false, false] },
] as const;

function circuit(kind: Kind, a: boolean, b: boolean): Blueprint {
  const parts = [
    { ...at('a', 'manualSwitch', 100, 100), switchOn: a },
    { ...at('b', 'manualSwitch', 200, 100), switchOn: b },
    at('gate', kind, 300, 100),
  ];
  const links = kind === 'notGate' ? [wire('a', 'gate')] : [wire('a', 'gate'), wire('b', 'gate')];
  return { space: 'spatial', parts, links };
}

describe('Spatial combinational circuits (S3D03)', () => {
  it.each(gates)('evaluates $kind using the planar truth table', ({ kind, output }) => {
    for (const [index, [a, b]] of cases.entries()) {
      const design = circuit(kind, a, b);
      expect(spatialDesignIssue(design)).toBeUndefined();
      const live = bodies(design);
      stepSpatial(live, design.links);
      expect(hasSignal(live, 'gate')).toBe(output[index]);
    }
  });

  it('passes a real optical crossing through a wire and records the read', () => {
    const design: Blueprint = {
      space: 'spatial',
      parts: [at('sensor', 'sensor', 250, 250), at('ball', 'ball', 250, 140), at('gate', 'notGate', 500, 250)],
      links: [wire('sensor', 'gate')],
    };
    const live = bodies(design);
    for (let tick = 0; tick < 120; tick++) {
      beginEventTick(live);
      stepSpatial(live, design.links);
    }
    expect(wasSignalActive(live, 'gate')).toBe(true);
    expect(hasSignal(live, 'sensor')).toBe(true);
    expect(hasSignal(live, 'gate')).toBe(false);
    expect(physicsEventTrace(live).events).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'signal-high', sourceId: 'sensor', targetId: 'gate' })]),
    );
  });

  it('propagates the live switch through a NOT gate and records causal sources', () => {
    const design = circuit('notGate', false, false);
    const live = bodies(design);
    stepSpatial(live, design.links);
    const gate = live.find((p) => p.id === 'gate')!;
    expect(signalPath(live, gate).map((p) => p.id)).toEqual(['a']);
    expect(applySwitchEvent(live, { tick: 1, partId: 'a', on: true })).toBe(true);
    stepSpatial(live, design.links);
    expect(hasSignal(live, 'gate')).toBe(false);
    expect(signalPath(live, gate)).toEqual([]);
  });
});
