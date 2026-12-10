import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { hasState } from './machine-part-state.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { LIGHT_PARTS } from './machine-light-catalog.ts';
import { traceLight } from './machine-light-trace.ts';

const wire = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 100, type: 'wire' });
const at = (id: string, kind: Part['kind'], x: number, y = 300, a = 0): Part => ({ id, kind, x, y, a });
const on = (part: Part) => ({ ...part, switchOn: true });
const always = () => true;

function run(parts: Part[], links: Link[], ticks: number) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}

describe('G10 light', () => {
  it('keeps every light part inside its physical bounds', () => {
    for (const spec of Object.values(LIGHT_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('reflects a laser beam off a 45 degree mirror onto a sensor above', () => {
    const parts = [
      at('laser', 'laser', 100),
      at('mirror', 'mirror', 300, 300, -Math.PI / 4),
      at('eye', 'lightSensor', 300, 100),
    ];
    const trace = traceLight(parts, always);
    expect(trace.beams).toHaveLength(2);
    // The beam turns at the mirror face, 4 px in front of its centre line.
    expect(Math.abs(trace.beams[1]!.x2 - 300)).toBeLessThan(8);
    expect(trace.hits.has('eye')).toBe(true);
    expect(traceLight(parts.slice(0, 1).concat(parts[2]!), always).hits.has('eye')).toBe(false);
  });

  it('splits a beam in a prism and focuses sunlight through a magnifier', () => {
    const split = traceLight([at('laser', 'laser', 100), at('prism', 'prism', 300)], always);
    expect(split.beams.filter((beam) => beam.x1 === 300)).toHaveLength(2);
    const sun = [at('sun', 'sunWindow', 300, 60), at('lens', 'magnifier', 300, 160), at('fuse', 'fuse', 300, 280)];
    const trace = traceLight(sun, always);
    expect(trace.hits.get('fuse')?.focused).toBe(true);
  });

  it('lights a wired sensor only while the powered laser shines on it', () => {
    const parts = [
      at('socket', 'wallSocket', 40),
      at('laser', 'laser', 100),
      at('eye', 'lightSensor', 300),
      at('lamp', 'deskLamp', 300, 420),
    ];
    const links = [wire('socket', 'laser'), wire('eye', 'lamp')];
    const dark = run(parts, links, 10);
    expect(hasSignal(dark, 'lamp')).toBe(false);
    const lit = run([on(parts[0]!), ...parts.slice(1)], links, 10);
    expect(hasSignal(lit, 'lamp')).toBe(true);
    expect(hasState(lit, 'eye', 'on')).toBe(true);
  });

  it('turns the flashlight on for good when a ball hits its button', () => {
    const parts = [
      at('torch', 'flashlight', 300, 300, -Math.PI / 2),
      at('ball', 'steel', 300, 150),
      at('panel', 'solarPanel', 300, 60),
    ];
    const items = run(parts, [], 120);
    expect(items.find((item) => item.id === 'torch')!.switchOn).toBe(true);
  });

  it('sets a fuse alight at the focus of the magnifier', () => {
    const parts = [at('sun', 'sunWindow', 300, 60), at('lens', 'magnifier', 300, 160), at('fuse', 'fuse', 300, 280)];
    const items = run(parts, [], 120);
    expect(hasState(items, 'fuse', 'lit')).toBe(true);
    expect(
      hasState(
        run(
          parts.filter((p) => p.id !== 'lens'),
          [],
          120,
        ),
        'fuse',
        'lit',
      ),
    ).toBe(false);
  });
});
