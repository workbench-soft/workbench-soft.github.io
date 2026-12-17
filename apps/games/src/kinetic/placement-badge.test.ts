import { describe, expect, it } from 'vitest';
import { placementBadgeLines } from './placement-badge.ts';

const description = { size: '150 × 16 px', angle: '17.189°' };

describe('Placement preview badges', () => {
  it('uses non-color state cues without technical dimensions on narrow boards', () => {
    expect(placementBadgeLines(true, true, description)).toEqual(['✓']);
    expect(placementBadgeLines(false, true, description)).toEqual(['×']);
  });

  it('preserves the full readout on wide boards', () => {
    expect(placementBadgeLines(true, false, description)).toEqual(['✓ Ready', '150 × 16 px · 17.189°']);
    expect(placementBadgeLines(false, false, description)[0]).toBe('× Cannot place');
  });
});
