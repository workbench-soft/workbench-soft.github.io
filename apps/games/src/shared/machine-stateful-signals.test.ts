import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { activeSignals, signalPath } from './machine-signals.ts';
import { replayRun } from './machine-replay.ts';
import { part } from './machine-puzzle-builder.ts';

function circuit(kind: Kind, connected = true): Blueprint {
  const design: Blueprint = {
    parts: [
      part('source', 'clock', 100, 100),
      part('node', kind, 250, 100),
      part('wheel', 'switchedWheel', 500, 100),
      part('extra', 'clock', 700, 100),
    ],
    links: [],
  };
  const connect = (from: string, to: string) => applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to);
  if (connected && !connect('source', 'node')) throw Error('Cannot connect source');
  if (connected && connect('extra', 'node')) throw Error('Second input accepted');
  expect(connect('node', 'wheel')).toBe(true);
  return design;
}

function sample(kind: Kind, connected = true) {
  const design = circuit(kind, connected);
  const live = bodies(design);
  const output: number[] = [];
  const clock: number[] = [];
  for (let tick = 1; tick <= 180; tick++) {
    step(live, design.links);
    const signals = activeSignals(live);
    if (signals.includes('source')) clock.push(tick);
    if (signals.includes('wheel')) output.push(tick);
  }
  return { output, clock, live };
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('Stateful signal elements', () => {
  it.each([
    ['edgeDetector', [1, 61, 121]],
    ['pulseGenerator', [...range(1, 6), ...range(61, 66), ...range(121, 126)]],
    ['toggleLatch', [...range(1, 60), ...range(121, 180)]],
    ['counterThree', range(121, 180)],
    ['debounce', [...range(6, 35), ...range(66, 95), ...range(126, 155)]],
  ] as const)('%s emits on the expected ticks', (kind, expected) => {
    const { output, clock } = sample(kind);
    expect(clock).toEqual([...range(1, 30), ...range(61, 90), ...range(121, 150)]);
    expect(output).toEqual(expected);
  });

  it.each(['edgeDetector', 'pulseGenerator', 'toggleLatch', 'counterThree', 'debounce'] as const)(
    '%s does not emit when disconnected',
    (kind) => {
      expect(sample(kind, false).output).toEqual([]);
    },
  );

  it('restores counter state and subsequent output through deterministic replay', () => {
    const design = circuit('counterThree');
    const live = bodies(design);
    for (let tick = 0; tick < 100; tick++) step(live, design.links);
    const restored = replayRun(design, -1, 100);
    expect(activeSignals(restored)).toEqual(activeSignals(live));
    expect(restored).toEqual(live);
    for (let tick = 0; tick < 40; tick++) {
      step(live, design.links);
      step(restored, design.links);
      expect(activeSignals(restored)).toEqual(activeSignals(live));
    }
    expect(restored[2].spin).toBeCloseTo(-2.4);
    expect(signalPath(restored, restored[2]).map((p) => p.id)).toEqual(['source', 'node']);
    const reset = bodies(design);
    step(reset, design.links);
    expect(activeSignals(reset)).not.toContain('node');
  });
});
