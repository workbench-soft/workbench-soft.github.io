import { describe, expect, it } from 'vitest';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { rememberRampSuggestion, suggestedRampPoint, defaultPlacement } from './starter-ramp-placement.ts';
import { setRepeatPlacement } from './placement-mode.ts';
import { armPlacement } from './placement-draft.ts';
import { WORLD } from '../shared/machine.ts';
import { placementPreview } from './placement-preview.ts';

const area = { left: 0, top: 0, right: 960, bottom: 620 };

function fixture() {
  const s = placementState();
  s.design = { parts: [{ id: 'ball', kind: 'ball', x: 400, y: 220, a: 0 }], links: [] };
  setRepeatPlacement(s, false);
  return s;
}

describe('Suggested first ramp position', () => {
  it('requires an explicit shortcut and leaves space for the ball to roll', () => {
    const s = fixture();
    expect(suggestedRampPoint(s, area)).toBeUndefined();
    rememberRampSuggestion(s);
    expect(defaultPlacement(s, area)).toEqual({ point: { x: 428, y: 292 }, suggested: true });
    expect(s.send).not.toHaveBeenCalled();
  });

  it('uses ordinary centre placement when the suggestion is outside the clear viewport or scene', () => {
    const s = fixture();
    rememberRampSuggestion(s);
    expect(defaultPlacement(s, { ...area, bottom: 250 }).suggested).toBe(false);
    s.design.parts[0].y = WORLD - 10;
    rememberRampSuggestion(s);
    expect(suggestedRampPoint(s, area)).toBeUndefined();
  });

  it('finds clear nearby space for centre placement but refuses the occupied pointer target', () => {
    const s = fixture();
    s.design.parts[0].x = 480;
    s.design.parts[0].y = 310;
    const centre = { x: 480, y: 310 };
    expect(placementPreview(s, centre, 'saved').valid).toBe(false);
    const target = defaultPlacement(s, area);
    expect(target.suggested).toBe(false);
    expect(target.point).not.toEqual(centre);
    expect(placementPreview(s, target.point, 'saved').valid).toBe(true);
    expect(s.send).not.toHaveBeenCalled();
  });

  it('rejects stale poses, drafts and repeated placement', () => {
    const s = fixture();
    rememberRampSuggestion(s);
    s.design.parts[0].x += 1;
    expect(suggestedRampPoint(s, area)).toBeUndefined();
    rememberRampSuggestion(s);
    setPlacementAngle(s, '45');
    expect(suggestedRampPoint(s, area)).toBeUndefined();
    armPlacement(s, 'ball');
    armPlacement(s, 'ramp');
    expect(suggestedRampPoint(s, area)).toBeUndefined();
    rememberRampSuggestion(s);
    setRepeatPlacement(s, true);
    expect(suggestedRampPoint(s, area)).toBeUndefined();
  });

  it('checks actual snapped geometry rather than advertising a bad preview', () => {
    const s = fixture();
    rememberRampSuggestion(s);
    s.gridStep = 12;
    expect(suggestedRampPoint(s, area)).toEqual({ x: 428, y: 292 });
    s.design.parts[0].y = 239;
    rememberRampSuggestion(s);
    s.gridStep = 48;
    expect(suggestedRampPoint(s, area)).toBeUndefined();
  });
});
