import { beforeAll, describe, expect, it } from 'vitest';
import { hasSignal } from '../machine-signal-graph.ts';
import { bodies, type Body, type Link, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

/** Runs a flat scene turned a quarter into depth and calls `each` after every tick. */
function deep(parts: Part[], ticks: number, links: Link[] = [], each: (live: Body[]) => void = () => {}) {
  const design = intoDepth({ parts, links });
  expect(spatialDesignIssue(design)).toBeUndefined();
  const live = bodies(design);
  for (let tick = 0; tick < ticks; tick++) {
    stepSpatial(live, links);
    each(live);
  }
  return live;
}
const find = (live: Body[], id: string) => live.find((part) => part.id === id) as Body & { z: number };
const socket = (switchOn: boolean, y = 300) => at('socket', 'wallSocket', 100, y, 0, { switchOn });
const power = (id: string) => wire('socket', id);

describe('G08 household electrics in depth', () => {
  it('flips the socket when a falling ball hits it and feeds a lamp through a strip', () => {
    const parts = [at('strip', 'powerStrip', 220, 300), at('lamp', 'deskLamp', 340, 300)];
    const links = [power('strip'), wire('strip', 'lamp')];
    expect(hasSignal(deep([socket(false), ...parts], 120, links), 'lamp')).toBe(false);
    const hit = deep([socket(false), ...parts, at('ball', 'steel', 100, 120)], 120, links);
    expect([find(hit, 'socket').switchOn, hasSignal(hit, 'lamp')]).toEqual([true, true]);
  });

  it('pops a cork off the toaster, or its own slice when nothing sits on top', () => {
    const toaster = at('toaster', 'toaster', 300, 300);
    let peak = 300;
    const loaded = deep([socket(true), toaster, at('cork', 'cork', 300, 262)], 150, [power('toaster')], (live) => {
      peak = Math.min(peak, find(live, 'cork').y);
    });
    expect([peak < 160, loaded.length]).toEqual([true, 3]);
    let slice = 300;
    const empty = deep([socket(true), toaster], 150, [power('toaster')], (live) => {
      slice = Math.min(slice, find(live, 'toaster-toast')?.y ?? 300);
    });
    expect([slice < 165, empty.length]).toEqual([true, 3]);
  });

  it('pulls a cork ball toward a powered vacuum cleaner', () => {
    const parts = [
      at('floor', 'longBeam', 300, 420),
      at('vac', 'vacuumCleaner', 200, 380),
      at('cork', 'cork', 330, 393),
    ];
    expect(find(deep([socket(false, 360), ...parts], 120, [power('vac')]), 'cork').z).toBeGreaterThan(320);
    expect(find(deep([socket(true, 360), ...parts], 120, [power('vac')]), 'cork').z).toBeLessThan(290);
  });

  it('switches the lamp off and on by a jerk on its cord', () => {
    const cord: Link = { id: 'cord', from: 'lamp', to: 'weight', type: 'rope', length: 150 };
    const parts = [at('lamp', 'deskLamp', 340, 300, 0, { switchOn: false }), at('weight', 'steel', 340, 390)];
    expect(find(deep([socket(true), ...parts], 60, [power('lamp'), cord]), 'lamp').switchOn).toBe(true);
  });
});
