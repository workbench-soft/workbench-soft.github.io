import { describe, expect, it } from 'vitest';
import {
  armPlacement,
  changePlacementAngle,
  parsePlacementAngle,
  placementDraft,
  stepPlacementAngle,
} from './placement-draft.ts';
import type { Kind } from '../shared/machine.ts';

describe('Local placement orientation draft', () => {
  it('preserves the exact authored default until the user changes the angle', () => {
    const s = { placement: 'ramp' as Kind | null };
    expect(placementDraft(s)).toMatchObject({ angle: 0.3, text: '17.189', error: '' });
    armPlacement(s, 'ramp');
    expect(placementDraft(s).angle).toBe(0.3);
    stepPlacementAngle(s, 1);
    expect(placementDraft(s).angle).toBeCloseTo(0.3 + Math.PI / 12, 12);
    stepPlacementAngle(s, -1);
    expect(placementDraft(s).angle).toBeCloseTo(0.3, 12);
  });
  it.each([
    ['12,5', 12.5],
    ['-15.25', -15.25],
    ['450', 90],
    ['-720', 0],
    [' .5 ', 0.5],
  ])('normalizes the decimal input %s without changing physical orientation', (text, degrees) => {
    expect(parsePlacementAngle(text as string)).toBeCloseTo((Number(degrees) * Math.PI) / 180);
  });
  it.each(['', '-', '.', 'NaN', 'Infinity', '1e309', '1,2.3', '10 degrees', '0x10'])('rejects %s', (text) => {
    expect(parsePlacementAngle(text)).toBeUndefined();
  });
  it('retains the last valid ghost angle while invalid input blocks placement', () => {
    const s = { placement: 'ramp' as Kind | null };
    const old = placementDraft(s);
    expect(changePlacementAngle(s, old.generation, '-')).toBe(true);
    expect(placementDraft(s)).toMatchObject({ angle: 0.3, text: '-', error: expect.any(String) });
    expect(changePlacementAngle(s, old.generation, '90')).toBe(false);
    stepPlacementAngle(s, 1);
    expect(placementDraft(s).error).toBe('');
  });
  it('refuses stale controls after switching away and back, and resets a different kind', () => {
    const s = { placement: 'ramp' as Kind | null };
    const original = placementDraft(s).generation;
    armPlacement(s, null);
    armPlacement(s, 'ramp');
    expect(changePlacementAngle(s, original, '90')).toBe(false);
    armPlacement(s, 'ball');
    expect(placementDraft(s)).toMatchObject({ angle: 0, text: '0' });
  });
});
