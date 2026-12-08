import { describe, expect, it, vi } from 'vitest';
import { finishPartDrag, movePartDrag, restorePartDrag } from './part-drag.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { updateFeedback } from './feedback-ui.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

function fixture(sent = true) {
  const s = groupState(sent);
  selectOnly(s, 'a');
  const base = { ...s.design.parts[0] };
  s.drag = { id: base.id, x: base.x, y: base.y, startX: base.x, startY: base.y, base };
  return s;
}

describe('Authoritative single-part drag', () => {
  it('preserves unrelated snapshots and sends one edit with the original base', () => {
    const s = fixture();
    s.gridStep = 24;
    movePartDrag(s, { x: 125, y: 114 });
    const previous = s.current.get('a')!;
    const base = { ...s.design.parts[0] };
    s.design.parts[2].x += 10;
    s.current.set('a', { ...base });
    restorePartDrag(s, previous, false);
    expect(s.current.get('a')).toEqual({ ...base, x: 120, y: 120 });
    finishPartDrag(s, true, 'cancelled');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base, part: { ...base, x: 120, y: 120 } });
  });

  it('does not send after remote parameter changes, and restores the newest part', () => {
    const s = fixture();
    movePartDrag(s, { x: 140, y: 150 });
    s.design.parts[0].driveSpeed = 4;
    finishPartDrag(s, true, 'cancelled');
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.get('a')).toEqual(s.design.parts[0]);
    expect(updateFeedback).toHaveBeenCalledWith('notice', 'Move cancelled because the selection or workshop changed.');
  });

  it('never resurrects a remotely deleted part', () => {
    const s = fixture();
    movePartDrag(s, { x: 140, y: 150 });
    s.design.parts.shift();
    finishPartDrag(s, true, 'cancelled');
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.has('a')).toBe(false);
  });

  it.each(['selection', 'offline', 'paused', 'replaced'] as const)(
    'cancels a preview after %s without replacing authoritative live state',
    (reason) => {
      const s = fixture();
      movePartDrag(s, { x: 140, y: 150 });
      const preview = s.current.get('a');
      s.current.set('a', { ...s.design.parts[0] });
      if (reason === 'selection') selectOnly(s, 'b');
      if (reason === 'offline') s.connected = false;
      if (reason === 'paused') s.phase = 'paused';
      restorePartDrag(s, preview, reason === 'replaced');
      expect(s.drag).toBeNull();
      expect(s.current.get('a')).toEqual(s.design.parts[0]);
      finishPartDrag(s, true, 'cancelled');
      expect(s.send).not.toHaveBeenCalled();
    },
  );

  it('ignores nonfinite movement and restores the base when enqueue fails', () => {
    const s = fixture(false);
    movePartDrag(s, { x: NaN, y: Infinity });
    expect(s.current.get('a')).toEqual(s.design.parts[0]);
    movePartDrag(s, { x: 140, y: 150 });
    finishPartDrag(s, true, 'cancelled');
    expect(s.send).toHaveBeenCalledOnce();
    expect(s.current.get('a')).toEqual(s.design.parts[0]);
  });
});
