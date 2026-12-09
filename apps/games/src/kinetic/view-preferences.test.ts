import { expect, it } from 'vitest';
import { projection, unproject } from './camera.ts';
import { applyView, captureView, decodeView } from './view-preferences.ts';

it('keeps the same camera center across a changed viewport and rejects corrupt preferences', () => {
  const view = { width: 1000, height: 600, ox: -50, oy: 40, scale: 2, yaw: 9, pitch: 0.4, orbit: true };
  const saved = decodeView(JSON.stringify(captureView(view)))!;
  const restored = { ...view, width: 400, height: 800, scale: 1, orbit: false };
  applyView(restored, saved);
  expect((restored.width / 2 - restored.ox) / restored.scale).toBe(saved.x);
  expect((restored.height / 2 - restored.oy) / restored.scale).toBe(saved.y);
  expect(restored.orbit).toBe(true);
  expect(restored.yaw).toBe(1.15);
  expect(restored.pitch).toBe(0.4);
  for (const raw of [
    '{',
    'null',
    JSON.stringify({ ...saved, schemaVersion: 2 }),
    JSON.stringify({ ...saved, scale: -1 }),
  ]) {
    expect(decodeView(raw)).toBeUndefined();
  }
});

it('recovers older edge-on views without losing their pan, zoom or orbit mode', () => {
  const view = { width: 400, height: 300, ox: -80, oy: 20, scale: 1.5, yaw: 0.3, pitch: 0.4, orbit: true };
  const saved = captureView(view);
  for (const sign of [-1, 1]) {
    const legacy = { ...saved, yaw: (sign * Math.PI) / 2, pitch: (sign * Math.PI) / 2 };
    const decoded = decodeView(JSON.stringify(legacy))!;
    expect(decoded).toEqual({ ...saved, yaw: sign * 1.15, pitch: sign * 1.05 });
    const restored = { ...view };
    applyView(restored, legacy);
    expect(captureView(restored)).toEqual(decoded);
    const { a, b, d } = projection(restored.yaw, restored.pitch);
    const point = unproject(a * 123, b * 123 + d * -87, restored.yaw, restored.pitch);
    expect(point.x).toBeCloseTo(123);
    expect(point.y).toBeCloseTo(-87);
  }
});

it('keeps ordinary saved angles unchanged and rejects nonfinite or corrupted preferences', () => {
  const view = { width: 400, height: 300, ox: 0, oy: 0, scale: 1, yaw: -0.7, pitch: 0.6, orbit: false };
  const saved = captureView(view);
  expect(decodeView(JSON.stringify(saved))).toEqual(saved);
  expect(decodeView(JSON.stringify({ ...saved, yaw: 7 }))).toBeUndefined();
  expect(decodeView(JSON.stringify({ ...saved, pitch: Infinity }))).toBeUndefined();
});

it('restores a wide fitted overview', () => {
  const view = { width: 360, height: 240, ox: 180, oy: 120, scale: 0.01, yaw: 0, pitch: 0, orbit: false };
  const saved = captureView(view);
  expect(decodeView(JSON.stringify(saved))).toEqual(saved);
});
