import { afterEach, describe, expect, it, vi } from 'vitest';
import { performGroupAction } from './group-actions.ts';
import { actionState } from './group-actions-test-support.ts';
import { beginGroupDrag, moveGroupDrag } from './group-drag.ts';
import { cancelPointers } from './pointer-edit.ts';
import * as translation from './group-translation.ts';
import type { EditorState } from './state.ts';

vi.mock('./inspector.ts', () => ({ setTool: (s: EditorState) => cancelPointers(s) }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
afterEach(() => vi.restoreAllMocks());

describe('Group actions during an unfinished drag', () => {
  it.each(['duplicate', 'delete'] as const)('cancels the preview before capturing %s bases', (action) => {
    const s = actionState();
    const before = structuredClone(s.design);
    expect(beginGroupDrag(s, 'a', { x: 100, y: 100 })).toBe(true);
    moveGroupDrag(s, { x: 250, y: 200 });
    expect(s.current.get('a')?.x).toBe(250);
    const original = translation.selectedBases;
    vi.spyOn(translation, 'selectedBases').mockImplementation((state) => {
      expect((state as EditorState).drag).toBeNull();
      expect(s.current.get('a')).toEqual(before.parts[0]);
      return original(state);
    });
    expect(performGroupAction(s, action)).toBe(true);
    expect(s.send).toHaveBeenCalledOnce();
    expect(vi.mocked(s.send).mock.calls[0][0]).toMatchObject({ bases: before.parts.slice(0, 2) });
    expect(s.drag).toBeNull();
    expect(s.board.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(s.design).toEqual(before);
  });
});
