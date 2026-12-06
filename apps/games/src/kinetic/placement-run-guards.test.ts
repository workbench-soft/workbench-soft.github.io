import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { place } from './placement-action.ts';
import { placementPreview } from './placement-preview.ts';
import { placementEditReason } from './placement-readiness.ts';
import { partActionModel } from './part-action-model.ts';
import { runClient } from './run-control-state.ts';
import { placementState, setPlacementAngle, placedCommand } from './placement-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { selectionIds } from './selection-state.ts';

vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.restoreAllMocks());

describe('Placement across durable simulation operations', () => {
  it.each(['loading', 'saving', 'pending', 'offline', 'error'] as const)(
    'refuses %s before allocating an ID and preserves the exact draft for recovery',
    (status) => {
      const s = placementState();
      setPlacementAngle(s, '45');
      const ids = selectionIds(s),
        uuid = vi.spyOn(crypto, 'randomUUID');
      runClient(s).status = status;
      expect(placementPreview(s, { x: 101, y: 203 }, 'saved')).toMatchObject({ valid: false });
      expect(placementEditReason(s, 'saved')).toContain('simulation action');
      expect(partActionModel(s, 'saved').canPlace).toBe(false);
      expect(place(s, 101, 203)).toBe(false);
      expect(uuid).not.toHaveBeenCalled();
      expect(s.send).not.toHaveBeenCalled();
      expect(selectionIds(s)).toEqual(ids);
      runClient(s).status = 'idle';
      expect(partActionModel(s, 'saved').canPlace).toBe(true);
      expect(place(s, 101, 203)).toBe(true);
      expect(uuid).toHaveBeenCalledOnce();
      expect(placedCommand(s)).toMatchObject({ t: 'put', part: { x: 101, y: 203, a: Math.PI / 4 } });
      expect(selectionIds(s)).toEqual(ids);
    },
  );
  it('guards saved local projects independently of their blueprint storage state', () => {
    const s = placementState();
    s.localSend = () => true;
    s.member = undefined;
    s.revision = undefined;
    rememberSaveStatus(s, 'local-saved');
    runClient(s).status = 'error';
    expect(place(s, 120, 240)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    runClient(s).status = 'idle';
    expect(place(s, 120, 240)).toBe(true);
  });
  it('keeps disconnection, role and phase explanations ahead of a simulation wait', () => {
    const s = placementState();
    runClient(s).status = 'pending';
    s.connected = false;
    expect(placementEditReason(s, 'saved')).toContain('Reconnect');
    s.connected = true;
    s.member!.role = 'viewer';
    expect(placementEditReason(s, 'saved')).toContain('View-only');
    s.member!.role = 'editor';
    s.phase = 'paused';
    expect(placementEditReason(s, 'saved')).toContain('Reset');
    s.phase = 'edit';
    runClient(s).status = 'unsupported';
    expect(placementEditReason(s, 'saved')).toBe('');
    s.revision = undefined;
    expect(placementEditReason(s, 'saved')).toContain('unavailable');
  });
});
