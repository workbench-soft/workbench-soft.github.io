import { describe, expect, it } from 'vitest';
import type { Part } from '../../shared/machine.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { graphics } from '../reference-detail-test-context.ts';
import { aimCamera, makeCamera } from './views.ts';
import { circuitAnchor } from './circuit-label-anchor.ts';
import { paintSpatialCircuitLabels } from './circuit-labels.ts';
import { partSolid } from './solids.ts';
import type { SpatialView } from './types.ts';

const size = { width: 800, height: 600 };
function camera(view: SpatialView, scale = 2) {
  const result = makeCamera(view);
  aimCamera(result, { ...size, view, target: [0, 0, 0], scale, yaw: 0, pitch: 0 });
  return result;
}
const gate = { ...part('gate', 'andGate', 20, 30), z: 100 };
function paint(parts: Part[], view: SpatialView, skip = new Set<string>()) {
  const { g, fake } = graphics();
  const state = { ...size, g, level: -999, signals: new Set<string>() };
  paintSpatialCircuitLabels(state, camera(view), parts, parts.map(partSolid), skip);
  return fake;
}

describe('Spatial circuit readability', () => {
  it('projects true depth in top view and keeps the shared readable circuit text', () => {
    const fake = paint([gate], 'top');
    expect(fake.translate.mock.calls[0]?.[0]).toBeCloseTo(440);
    expect(fake.translate.mock.calls[0]?.[1]).toBeCloseTo(500);
    expect(fake.strokeText.mock.calls[0]?.[0]).toBe('AND');
    expect(fake.fillText.mock.calls[0]?.[0]).toBe('AND');
  });

  it('skips tiny, offscreen, behind-camera and edge-clipped labels', () => {
    expect(circuitAnchor(camera('front', 0.1), size, partSolid(gate), 'AND')).toBeNull();
    expect(circuitAnchor(camera('front'), size, partSolid({ ...gate, x: 2000 }), 'AND')).toBeNull();
    expect(circuitAnchor(camera('perspective'), size, partSolid({ ...gate, z: 2000 }), 'AND')).toBeNull();
    expect(circuitAnchor(camera('front'), size, partSolid({ ...gate, x: 199 }), 'AND')).toBeNull();
  });

  it('does not label a circuit behind an opaque body or a hidden circuit', () => {
    const cover = { ...part('cover', 'crate', 20, 30), z: 200 };
    expect(paint([gate, cover], 'front').fillText).not.toHaveBeenCalled();
    expect(paint([gate], 'front', new Set([gate.id])).fillText).not.toHaveBeenCalled();
    expect(paint([gate, cover], 'front', new Set([cover.id])).fillText).toHaveBeenCalledTimes(1);
  });

  it('uses parallel view rays rather than pointing toward the camera centre', () => {
    const shifted = { ...gate, x: 120 };
    const cover = { ...part('cover', 'crate', 120, 30), z: 200 };
    expect(paint([shifted, cover], 'front').fillText).not.toHaveBeenCalled();
    const clear = { ...cover, x: -120 };
    expect(paint([shifted, clear], 'front').fillText).toHaveBeenCalledTimes(1);
  });
});
