import { describe, expect, it, vi } from 'vitest';
import { rememberPlacement, settlePlacement } from './placement-confirmation.ts';
import { placementState } from './placement-test-support.ts';
import { selectionIds, replaceSelection } from './selection-state.ts';
import { armPlacement } from './placement-draft.ts';
import type { EditorState } from './state.ts';
import type { Part } from '../shared/machine.ts';
import { updateFeedback } from './feedback-ui.ts';

vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const part: Part = { id: 'new-ramp', kind: 'ramp', x: 100, y: 200, a: 0.3 };
function pending(s: EditorState) {
  rememberPlacement(s, part);
  s.design.parts.push({ ...part });
  return { t: 'put', part: { ...part } };
}

describe('Confirmed placement adoption', () => {
  it('ignores another command and requires the exact applied part', () => {
    const s = placementState();
    const edit = pending(s);
    settlePlacement(s, { ...edit, part: { ...part, x: 999 } }, true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    settlePlacement(s, edit, true);
    expect(selectionIds(s)).toEqual([part.id]);
  });
  it('preserves later selection and placement intent, including an away/back cycle', () => {
    for (const change of [
      (s: EditorState) => {
        replaceSelection(s, ['c']);
        replaceSelection(s, ['a', 'b']);
      },
      (s: EditorState) => {
        armPlacement(s, null);
        armPlacement(s, 'ramp');
      },
    ]) {
      const s = placementState();
      const edit = pending(s);
      change(s);
      settlePlacement(s, edit, true);
      expect(selectionIds(s)).toEqual(['a', 'b']);
    }
  });
  it('refuses author, mission, phase, missing part and changed-pose adoption', () => {
    const changes = [
      (s: EditorState) => {
        s.member!.participantId = 'other';
      },
      (s: EditorState) => {
        s.level = -2;
      },
      (s: EditorState) => {
        s.phase = 'paused';
      },
      (s: EditorState) => {
        s.design.parts.pop();
      },
      (s: EditorState) => {
        s.design.parts.at(-1)!.a = 1;
      },
    ];
    for (const change of changes) {
      const s = placementState();
      const edit = pending(s);
      change(s);
      settlePlacement(s, edit, true);
      expect(selectionIds(s)).toEqual(['a', 'b']);
    }
  });
  it('reports a refused outcome without claiming the attempted edit was retained', () => {
    const s = placementState();
    const edit = pending(s);
    settlePlacement(s, edit, false);
    settlePlacement(s, edit, true);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(updateFeedback).toHaveBeenCalledWith('notice', expect.stringContaining('not applied'));
  });
});
