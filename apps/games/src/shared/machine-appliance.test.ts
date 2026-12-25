import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { validSwitchTarget } from './machine-run-switch-events.ts';
import { step } from './machine-physics.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { APPLIANCE_PARTS } from './machine-appliance-catalog.ts';

const wire = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 100, type: 'wire' });
const belt = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 200, type: 'belt' });
const at = (id: string, kind: Part['kind'], x: number, y = 300, a = 0): Part => ({ id, kind, x, y, a });

function run(parts: Part[], links: Link[], ticks: number) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const find = (items: ReturnType<typeof bodies>, id: string) => items.find((item) => item.id === id)!;
const on = (part: Part) => ({ ...part, switchOn: true });

describe('G08 household electrics', () => {
  it('keeps every appliance profile inside its physical bounds', () => {
    for (const spec of Object.values(APPLIANCE_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('powers a lamp through a power strip only while the socket is on', () => {
    const parts = [at('socket', 'wallSocket', 100), at('strip', 'powerStrip', 220), at('lamp', 'deskLamp', 340)];
    const links = [wire('socket', 'strip'), wire('strip', 'lamp')];
    expect(hasSignal(run(parts, links, 10), 'lamp')).toBe(false);
    const lit = run([on(parts[0]!), parts[1]!, parts[2]!], links, 10);
    expect(hasSignal(lit, 'lamp')).toBe(true);
    expect(validSwitchTarget(lit[0], false)).toBe(true);
  });

  it('flips the socket rocker when a falling ball hits it', () => {
    const parts = [at('socket', 'wallSocket', 300, 300), at('ball', 'steel', 300, 120), at('lamp', 'deskLamp', 420)];
    const items = run(parts, [wire('socket', 'lamp')], 120);
    expect(find(items, 'socket').switchOn).toBe(true);
    expect(hasSignal(items, 'lamp')).toBe(true);
  });

  it('pops a cork off the toaster one second after power arrives', () => {
    const parts = [on(at('socket', 'wallSocket', 100)), at('toaster', 'toaster', 300), at('cork', 'cork', 300, 262)];
    const items = bodies({ parts, links: [wire('socket', 'toaster')] });
    let peak = 300;
    let waiting = 0;
    for (let tick = 0; tick < 150; tick++) {
      step(items, [wire('socket', 'toaster')]);
      peak = Math.min(peak, find(items, 'cork').y);
      if (tick === 50) waiting = find(items, 'cork').y;
    }
    expect(waiting).toBeGreaterThan(250);
    expect(peak).toBeLessThan(150);
  });

  it('pops its own slice once when nothing sits on top', () => {
    const parts = [on(at('socket', 'wallSocket', 100)), at('toaster', 'toaster', 300)];
    const items = bodies({ parts, links: [wire('socket', 'toaster')] });
    const heights: number[] = [];
    for (let tick = 0; tick < 240; tick++) {
      step(items, [wire('socket', 'toaster')]);
      const slice = items.find(({ id }) => id === 'toaster-toast');
      if (slice) heights.push(slice.y);
    }
    expect(heights).toHaveLength(181);
    expect(Math.min(...heights)).toBeLessThan(160);
    expect(items).toHaveLength(3);
    expect(run([...parts, at('cork', 'cork', 300, 262)], [wire('socket', 'toaster')], 90)).toHaveLength(3);
  });

  it('pulls a cork ball toward a powered vacuum cleaner', () => {
    const parts = [
      on(at('socket', 'wallSocket', 40, 360)),
      at('floor', 'longBeam', 300, 420),
      at('vac', 'vacuumCleaner', 200, 380),
      at('cork', 'cork', 330, 393),
    ];
    const off = run([{ ...parts[0]!, switchOn: false }, ...parts.slice(1)], [wire('socket', 'vac')], 120);
    const pulled = run(parts, [wire('socket', 'vac')], 120);
    expect(find(off, 'cork').x).toBeGreaterThan(320);
    expect(find(pulled, 'cork').x).toBeLessThan(290);
  });

  it('turns a belt with the electric motor and the mixer only while powered', () => {
    for (const kind of ['electricMotor', 'kitchenMixer'] as const) {
      const parts = [at('socket', 'wallSocket', 100), at('m', kind, 300), at('fan', 'beltFan', 500)];
      const links = [wire('socket', 'm'), belt('m', 'fan')];
      expect(Math.abs(find(run(parts, links, 90), 'fan').spin ?? 0)).toBeLessThan(0.05);
      expect(Math.abs(find(run([on(parts[0]!), parts[1]!, parts[2]!], links, 90), 'fan').spin ?? 0)).toBeGreaterThan(1);
    }
  });
});
