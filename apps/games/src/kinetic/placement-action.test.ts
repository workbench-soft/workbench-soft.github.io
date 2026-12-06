import { beforeEach, describe, expect, it, vi } from 'vitest';
import { place, placeAtCentre } from './placement-action.ts';
import { placementState, setPlacementAngle, placedCommand } from './placement-test-support.ts';
import { selectionIds } from './selection-state.ts';
import { placementContext } from './placement-context.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { armPlacement } from './placement-draft.ts';
import { visibleSceneCentre } from './visible-scene-centre.ts';
import { settlePlacement } from './placement-confirmation.ts';
import { applyEdit } from '../shared/machine-commands.ts';

vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./visible-scene-centre.ts', () => ({
  visibleSceneCentre: vi.fn<() => { x: number; y: number }>(() => ({ x: 123, y: 234 })),
}));
beforeEach(() => vi.clearAllMocks());

describe('Placement command activation', () => {
  it('stages the exact preview once and waits for authoritative settlement before selection', () => {
    const s = placementState();
    setPlacementAngle(s, '45');
    s.gridStep = 12;
    expect(place(s, 101, 203)).toBe(true);
    const edit = placedCommand(s);
    expect(s.send).toHaveBeenCalledOnce();
    expect(edit).toMatchObject({ t: 'put', part: { kind: 'ramp', x: 96, y: 204, a: Math.PI / 4 } });
    expect(edit.part.id).toMatch(/^[a-f0-9-]{36}$/);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(applyEdit(s.design, s.level, edit)).toBe(true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    settlePlacement(s, structuredClone(edit), true);
    expect(selectionIds(s)).toEqual([edit.part.id]);
  });
  it('places at the unobstructed helper centre and retains the exact default orientation', () => {
    const s = placementState();
    expect(placeAtCentre(s)).toBe(true);
    expect(visibleSceneCentre).toHaveBeenCalledExactlyOnceWith(s);
    expect(placedCommand(s).part).toMatchObject({ x: 123, y: 234, a: 0.3 });
  });
  it('refuses stale controls and pending edits without generating or submitting a replacement', () => {
    const s = placementState();
    const context = placementContext(s);
    armPlacement(s, null);
    armPlacement(s, 'ramp');
    expect(place(s, 100, 200, context)).toBe(false);
    rememberSaveStatus(s, 'saving');
    expect(place(s, 100, 200)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('does not keep an adoption request when staging refuses the edit', () => {
    const s = placementState(false);
    expect(place(s, 100, 200)).toBe(false);
    const edit = placedCommand(s);
    applyEdit(s.design, s.level, edit);
    settlePlacement(s, edit, true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('refuses outside and nonfinite coordinates at the submission boundary', () => {
    const s = placementState();
    expect(place(s, 9000, 200)).toBe(false);
    expect(place(s, NaN, 200)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
  });
});
