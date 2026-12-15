import { describe, expect, it } from 'vitest';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { placementPreview, placementDescription, placementBaseReason } from './placement-preview.ts';
import { armPlacement } from './placement-draft.ts';
import { WORLD } from '../shared/machine.ts';

describe('Shared placement preview pose', () => {
  it('explains phase and connection restrictions after transport disarms placement', () => {
    const s = placementState();
    armPlacement(s, null);
    for (const phase of ['running', 'paused'] as const) {
      s.phase = phase;
      expect(placementBaseReason(s, 'saved')).toContain('Reset the simulation');
    }
    s.connected = false;
    expect(placementBaseReason(s, 'offline')).toContain('Reconnect');
    s.connected = true;
    s.phase = 'edit';
    expect(placementBaseReason(s, 'saved')).toContain('Choose a part');
  });
  it('uses the draft angle, catalogue dimensions and one grid calculation', () => {
    const s = placementState();
    s.gridStep = 12;
    setPlacementAngle(s, '45');
    expect(placementPreview(s, { x: 101, y: 203 }, 'saved')).toMatchObject({
      valid: true,
      part: { kind: 'ramp', x: 96, y: 204, a: Math.PI / 4 },
    });
    expect(placementDescription(s)).toEqual({ name: 'Ramp', size: '150 × 16 px', angle: '45°' });
  });
  it('rejects an outside cursor before snapping instead of silently clamping it to an edge', () => {
    const s = placementState();
    s.gridStep = 48;
    const preview = placementPreview(s, { x: WORLD + 1, y: 10 }, 'saved');
    expect(preview).toMatchObject({ valid: false, part: { x: WORLD + 1 }, reason: expect.stringContaining('bounds') });
    expect(placementPreview(s, { x: NaN, y: 10 }, 'saved')).toMatchObject({ valid: false, finite: false });
  });
  it('refuses physical overlap while preserving legal world-edge centres', () => {
    const s = placementState();
    expect(placementPreview(s, s.design.parts[0], 'saved')).toMatchObject({
      valid: false,
      reason: expect.stringContaining('Overlaps'),
    });
    expect(placementPreview(s, { x: -WORLD, y: WORLD }, 'saved').valid).toBe(true);
  });
  it('shows stock exhaustion and invalid draft input before submitting', () => {
    const s = placementState();
    s.level = -2;
    s.design = { parts: [], links: [] };
    const preview = placementPreview(s, { x: 100, y: 200 }, 'saved');
    expect(preview).toMatchObject({ valid: false, reason: expect.stringContaining('stock') });
    armPlacement(s, 'hamster');
    expect(placementPreview(s, { x: 100, y: 200 }, 'saved').valid).toBe(true);
    setPlacementAngle(s, '-');
    expect(placementPreview(s, { x: 100, y: 200 }, 'saved')).toMatchObject({
      valid: false,
      reason: expect.stringContaining('decimal angle'),
    });
  });
});
