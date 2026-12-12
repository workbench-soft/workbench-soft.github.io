import { describe, expect, it } from 'vitest';
import type { Link, Part } from '../../shared/machine.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { notePulses, paintPulses, PULSE_MS, type PulseView } from '../motion-pulse.ts';
import { graphics } from '../reference-detail-test-context.ts';
import { pulseProjection } from './feedback-pulses.ts';
import { aimCamera, makeCamera } from './views.ts';
import type { SpatialView } from './types.ts';

const size = { width: 800, height: 600 };
function projection(view: SpatialView) {
  const camera = makeCamera(view);
  aimCamera(camera, { ...size, view, target: [0, 0, 0], scale: 1, yaw: 0, pitch: 0 });
  return pulseProjection(camera, size);
}
const pulse = { x: 20, y: 30, z: 100, r: 40, at: 0 };

function state() {
  const current = new Map<string, Part>();
  const view: PulseView = { current, level: 1, phase: 'edit', running: false, scale: 1, design: { links: [] } };
  return { view, current };
}

describe('Spatial placement and connection feedback', () => {
  it('projects the ring in the actual top and side views', () => {
    const top = projection('top')(pulse, pulse.r)!;
    expect(top.x).toBeCloseTo(420);
    expect(top.y).toBeCloseTo(400);
    expect(top.r).toBeCloseTo(40);
    const side = projection('side')(pulse, pulse.r)!;
    expect(side.x).toBeCloseTo(300);
    expect(side.y).toBeCloseTo(330);
    expect(side.r).toBeCloseTo(40);
  });

  it('scales nearer perspective rings and skips offscreen or behind-camera rings', () => {
    const project = projection('perspective');
    expect(project(pulse, 40)!.r).toBeGreaterThan(project({ ...pulse, z: 0 }, 40)!.r);
    expect(project({ ...pulse, z: 2000 }, 40)).toBeNull();
    expect(project({ ...pulse, x: 5000 }, 40)).toBeNull();
  });

  it('paints a confirmed part once, expires and cancels for reduced motion without replay', () => {
    const { view, current } = state();
    const { g, fake } = graphics();
    const project = projection('top');
    notePulses(view, 0, false);
    current.set('ramp', { ...part('ramp', 'ramp', 20, 30), z: 100 });
    notePulses(view, 10, false);
    expect(paintPulses(g, view, 20, project)).toBe(true);
    const [x, y] = fake.arc.mock.calls[0]!;
    expect(x).toBeCloseTo(420);
    expect(y).toBeCloseTo(400);
    expect(paintPulses(g, view, 10 + PULSE_MS, project)).toBe(false);
    current.set('next', part('next', 'ball', 20, 30));
    notePulses(view, 200, false);
    expect(paintPulses(g, view, 210, project)).toBe(true);
    notePulses(view, 211, true);
    expect(paintPulses(g, view, 212, project)).toBe(false);
    notePulses(view, 213, false);
    expect(paintPulses(g, view, 214, project)).toBe(false);
  });

  it('projects new connections at the target depth and cancels when a run starts', () => {
    const { view, current } = state();
    const { g, fake } = graphics();
    current.set('a', part('a', 'ball', 0, 0));
    current.set('b', { ...part('b', 'ramp', 20, 30), z: 100 });
    notePulses(view, 0, false);
    view.design = { links: [{ id: 'link', from: 'a', to: 'b', length: 80 } as Link] };
    notePulses(view, 5, false);
    expect(paintPulses(g, view, 20, projection('top'))).toBe(true);
    const [x, y] = fake.arc.mock.calls[0]!;
    expect(x).toBeCloseTo(420);
    expect(y).toBeCloseTo(400);
    view.running = true;
    notePulses(view, 21, false);
    expect(paintPulses(g, view, 22, projection('top'))).toBe(false);
  });

  it('does not request extra frames when the entire pulse is offscreen', () => {
    const { view, current } = state();
    const { g, fake } = graphics();
    notePulses(view, 0, false);
    current.set('outside', part('outside', 'crate', 5000, 0));
    notePulses(view, 5, false);
    expect(paintPulses(g, view, 20, projection('top'))).toBe(false);
    expect(fake.arc).not.toHaveBeenCalled();
  });
});
