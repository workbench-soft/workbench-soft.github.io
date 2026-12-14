import { describe, expect, it, vi } from 'vitest';
import { rememberPlacement, settlePlacement } from './placement-confirmation.ts';
import { placementState } from './placement-test-support.ts';
import { selectionIds } from './selection-state.ts';
import { armPlacement } from './placement-draft.ts';
import { setRepeatPlacement } from './placement-mode.ts';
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

describe('Single placement adoption', () => {
  it.each([-1, 0])('disarms confirmed default placement at level %d and keeps the placed part selected', (level) => {
    const s = placementState();
    s.level = level;
    Object.assign(s.board, { dataset: { tool: 'place' } });
    const edit = pending(s);
    settlePlacement(s, edit, true);
    expect(selectionIds(s)).toEqual([part.id]);
    expect(s.placement).toBeNull();
    expect(s.ghost).toBeNull();
    expect(s.board.dataset.tool).toBe('select');
    expect(updateFeedback).toHaveBeenCalledWith('notice', expect.stringContaining('Drag to move'));
    expect(s.send).not.toHaveBeenCalled();
  });

  it('preserves repeat mode when chosen before acknowledgement', () => {
    const s = placementState();
    const edit = pending(s);
    setRepeatPlacement(s, true);
    settlePlacement(s, edit, true);
    expect(s.placement).toBe('ramp');
    expect(selectionIds(s)).toEqual([part.id]);
  });

  it('does not disarm a newer preview or a rejected placement', () => {
    const s = placementState();
    const edit = pending(s);
    armPlacement(s, 'ball');
    settlePlacement(s, edit, true);
    expect(s.placement).toBe('ball');
    expect(selectionIds(s)).toEqual(['a', 'b']);
    const retry = placementState();
    settlePlacement(retry, pending(retry), false);
    expect(retry.placement).toBe('ramp');
  });
});
