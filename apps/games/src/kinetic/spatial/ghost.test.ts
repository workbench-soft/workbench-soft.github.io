import { Ray, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { armPlacement, changePlacementAngle, placementDraft } from '../placement-draft.ts';
import type { EditorState } from '../state.ts';
import { activeGhost } from './ghost.ts';
import { updateGhost } from './pick.ts';
import { spatialSession } from './session.ts';

function state() {
  return {
    placement: 'ramp',
    level: -999,
    gridStep: 0,
    design: { parts: [], links: [], space: 'spatial' },
    current: new Map(),
  } as unknown as EditorState;
}
const hit = new Ray(new Vector3(360, -100, 100), new Vector3(0, 1, 0));
const miss = new Ray(new Vector3(360, -100, 100), new Vector3(0, 0, 1));

describe('Spatial preview lifecycle', () => {
  it('clears a missed ray instead of committing the last valid hit', () => {
    const s = state();
    const first = updateGhost(s, hit);
    expect(first?.refusal).toBeNull();
    expect(activeGhost(s)).toBe(first);
    expect(updateGhost(s, miss)).toBeUndefined();
    expect(activeGhost(s)).toBeNull();
    const next = updateGhost(s, hit);
    expect(next?.center).toEqual(first?.center);
    expect(activeGhost(s)).toBe(next);
  });

  it('discards canceled, rearmed or rotated placement drafts', () => {
    const s = state();
    updateGhost(s, hit);
    armPlacement(s, null);
    expect(activeGhost(s)).toBeNull();
    armPlacement(s, 'ramp');
    updateGhost(s, hit);
    armPlacement(s, 'ramp');
    expect(activeGhost(s)).toBeNull();
    updateGhost(s, hit);
    changePlacementAngle(s, placementDraft(s).generation, '25');
    expect(activeGhost(s)).toBeNull();
  });

  it('invalidates previews on mission, grid height, grid spacing and projection changes', () => {
    const s = state();
    updateGhost(s, hit);
    s.level--;
    expect(activeGhost(s)).toBeNull();
    updateGhost(s, hit);
    spatialSession(s).gridY -= 12;
    expect(activeGhost(s)).toBeNull();
    updateGhost(s, hit);
    s.gridStep = 12;
    expect(activeGhost(s)).toBeNull();
    updateGhost(s, hit);
    spatialSession(s).view = 'top';
    expect(activeGhost(s)).toBeNull();
  });
});
