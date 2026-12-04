import { expect, it } from 'vitest';
import { applyView, captureView, decodeView } from './view-preferences.ts';

it('keeps the same camera center across a changed viewport and rejects corrupt preferences', () => {
  const view = { width: 1000, height: 600, ox: -50, oy: 40, scale: 2, yaw: 9, pitch: 0.4, orbit: true };
  const saved = decodeView(JSON.stringify(captureView(view)))!;
  const restored = { ...view, width: 400, height: 800, scale: 1, orbit: false };
  applyView(restored, saved);
  expect((restored.width / 2 - restored.ox) / restored.scale).toBe(saved.x);
  expect((restored.height / 2 - restored.oy) / restored.scale).toBe(saved.y);
  expect(restored.orbit).toBe(true);
  for (const raw of [
    '{',
    'null',
    JSON.stringify({ ...saved, schemaVersion: 2 }),
    JSON.stringify({ ...saved, scale: -1 }),
  ]) {
    expect(decodeView(raw)).toBeUndefined();
  }
});
