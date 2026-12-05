import { beforeEach, describe, expect, it, vi } from 'vitest';
import { performArrangement, commitArrangement } from './arrange-actions.ts';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { arrangeState } from './arrange-test-support.ts';
import { arrange } from '../shared/machine-arrange-fixture.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { rotate } from './actions.ts';
import { selectionIds, selectOnly } from './selection-state.ts';

vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
beforeEach(() => vi.clearAllMocks());
describe('Selection arrangement intent', () => {
  it('sends one complete rotation for keyboard increments and preserves selection until authority responds', () => {
    const s = arrangeState(),
      before = structuredClone(s.design);
    rotate(s, -1);
    expect(s.send).toHaveBeenCalledExactlyOnceWith(
      arrange(before.parts.slice(0, 2), { t: 'rotate', angle: -Math.PI / 12 }),
    );
    expect(s.design).toEqual(before);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('rejects old rendered callbacks after selection, peer revision, phase or capability changes', () => {
    for (const change of [
      (s: ReturnType<typeof arrangeState>) => selectOnly(s, 'c'),
      (s: ReturnType<typeof arrangeState>) => {
        s.revision!.rev++;
      },
      (s: ReturnType<typeof arrangeState>) => {
        s.phase = 'paused';
      },
      (s: ReturnType<typeof arrangeState>) => {
        s.revision!.editCapabilities = ['translate-parts'];
      },
    ]) {
      const s = arrangeState(),
        context = arrangementContext(s),
        command = arrange(s.design.parts.slice(0, 2), { t: 'rotate', angle: 1 });
      change(s);
      expect(commitArrangement(s, command, context).sent).toBe(false);
      expect(s.send).not.toHaveBeenCalled();
    }
  });
  it('blocks busy storage and non-edit roles, and explains count requirements', () => {
    const s = arrangeState();
    expect(arrangementModel(s, 'saved')).toMatchObject({ align: true, distribute: false, rotate: true });
    expect(arrangementModel(s, 'waiting')).toMatchObject({ pending: true, rotate: false });
    rememberSaveStatus(s, 'saving');
    expect(performArrangement(s, { t: 'rotate', angle: 1 })).toContain('Wait');
    s.member!.role = 'viewer';
    expect(arrangementModel(s, 'saved').reason).toContain('View-only');
    expect(s.send).not.toHaveBeenCalled();
  });
});
