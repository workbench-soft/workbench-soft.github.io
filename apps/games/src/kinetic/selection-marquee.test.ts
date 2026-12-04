import { describe, expect, it } from 'vitest';
import { beginMarquee, finishMarquee, moveMarquee } from './selection-marquee.ts';
import { selectOnly, selectionIds } from './selection-state.ts';
import { groupState } from './group-test-support.ts';

const event = (x: number, y: number, shiftKey = false) => ({ clientX: x, clientY: y, shiftKey }) as PointerEvent;

describe('Marquee selection lifecycle', () => {
  it('replaces on a plain box and unions on a Shift box without mutating the design', () => {
    const s = groupState();
    const original = structuredClone(s.design);
    beginMarquee(s, event(270, 270));
    moveMarquee(s, event(330, 330));
    expect(selectionIds(s)).toEqual(['a', 'b']);
    finishMarquee(s, true);
    expect(selectionIds(s)).toEqual(['c']);
    beginMarquee(s, event(60, 60, true));
    moveMarquee(s, event(200, 140, true));
    finishMarquee(s, true);
    expect(selectionIds(s)).toEqual(['c', 'a', 'b']);
    expect(s.selected).toBe('c');
    expect(s.design).toEqual(original);
    expect(s.send).not.toHaveBeenCalled();
  });

  it('cancels without changing selection and treats a Shift blank click as a no-op', () => {
    const s = groupState();
    beginMarquee(s, event(270, 270));
    moveMarquee(s, event(330, 330));
    finishMarquee(s, false);
    expect(selectionIds(s)).toEqual(['a', 'b']);
    selectOnly(s, 'challenge-floor');
    beginMarquee(s, event(10, 10, true));
    finishMarquee(s, true);
    expect(selectionIds(s)).toEqual(['challenge-floor']);
    beginMarquee(s, event(10, 10));
    finishMarquee(s, true);
    expect(selectionIds(s)).toEqual([]);
  });

  it('does not restore a selected part deleted by a peer during an additive box', () => {
    const s = groupState();
    beginMarquee(s, event(270, 270, true));
    moveMarquee(s, event(330, 330, true));
    s.design.parts = s.design.parts.filter((part) => part.id !== 'a');
    s.current.delete('a');
    s.selectedIds.delete('a');
    s.selected = 'b';
    finishMarquee(s, true);
    expect(selectionIds(s)).toEqual(['b', 'c']);
    expect(s.selected).toBe('b');
  });
});
