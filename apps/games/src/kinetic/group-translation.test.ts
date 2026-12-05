import { describe, expect, it, vi } from 'vitest';
import { nudge, rotate, duplicate, remove } from './actions.ts';
import { groupDelta, translateSelection } from './group-translation.ts';
import { beginGroupDrag, moveGroupDrag } from './group-drag.ts';
import { groupState } from './group-test-support.ts';
import { WORLD } from '../shared/machine.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

describe('Group movement rules at the client boundary', () => {
  it('clamps one common displacement at each world edge without distorting the group', () => {
    const s = groupState();
    const bases = s.design.parts.slice(0, 2);
    const delta = groupDelta(bases, WORLD * 2, -WORLD * 2);
    expect(delta).toEqual({ dx: WORLD - 156, dy: -WORLD - 100 });
    expect(bases[1].x + delta.dx - (bases[0].x + delta.dx)).toBe(56);
    expect(groupDelta(bases, NaN, 1)).toEqual({ dx: 0, dy: 0 });
  });

  it('nudges the whole group once and blocks direct single-part destructive shortcuts', () => {
    const s = groupState();
    nudge(s, 10, -1);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 10,
      dy: -1,
    });
    vi.mocked(s.send).mockClear();
    rotate(s, 1);
    duplicate(s);
    remove(s);
    expect(s.send).not.toHaveBeenCalled();
    expect(translateSelection(s, 0, 0)).toBe(false);
  });

  it('does not snap the anchor against another selected member', () => {
    const s = groupState();
    s.mechanicalSnap = true;
    beginGroupDrag(s, 'a', { x: 100, y: 100 });
    moveGroupDrag(s, { x: 105, y: 100 });
    expect(s.current.get('a')?.x).toBe(105);
    expect(s.current.get('b')?.x).toBe(161);
  });
});
