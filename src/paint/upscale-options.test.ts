import { describe, expect, it } from 'vitest';
import { upscaleOptionsState } from './engine/upscale-options';

const settings = { model: 'photo', factor: '2', resolution: '2560', maximum: '4096' };
const models = { photo: { size: '64 MB' } };

describe('Paint upscale option policy', () => {
  it('reports the selected local neural output and model size', () => {
    const state = upscaleOptionsState(300, 200, settings, models);
    expect(state.valid).toBe(true);
    expect(state.feedback.dimensions).toBe('300 × 200 → 600 × 400 px · model 64 MB');
  });

  it.each([
    { width: 5000, factor: '2' },
    { width: 100, factor: '3' },
  ])('disables unsupported neural output: %j', ({ width, factor }) => {
    const state = upscaleOptionsState(width, 100, { ...settings, factor }, models);
    expect(state.valid).toBe(false);
    expect(state.feedback.dimensions).toMatch(/Invalid|8192/);
  });

  it.each([
    { resolution: '16', maximum: '4096', valid: true },
    { resolution: '16.5', maximum: '4096', valid: false },
    { resolution: '15', maximum: '4096', valid: false },
    { resolution: '2560', maximum: '2048', valid: false },
    { resolution: '2560', maximum: '4097', valid: false },
  ])('validates SeedVR2 edges: %j', ({ resolution, maximum, valid }) => {
    const state = upscaleOptionsState(100, 100, { ...settings, model: 'seedvr2', resolution, maximum }, models);
    expect(state.valid).toBe(valid);
    expect(state.feedback.status).toBe('Private SeedVR2 · installed ComfyUI models are reused.');
    expect(state.feedback.dimensions).toContain(valid ? 'Target short edge' : 'Choose valid edges');
  });
});
