import { describe, expect, it, vi } from 'vitest';
import { finishPartDrag, movePartDrag } from './part-drag.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { cancelPointers } from './pointer-edit.ts';
import { resizeEditorViewport } from './viewport-touch-resize.ts';

vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

function fixture() {
  vi.clearAllMocks();
  const s = groupState();
  selectOnly(s, 'a');
  const base = { ...s.design.parts[0] };
  s.drag = { id: base.id, x: base.x, y: base.y, startX: base.x, startY: base.y, base };
  return s;
}

describe('Touch drag during viewport resize', () => {
  it('preserves preview and commits the new position once when the height changes', () => {
    const s = fixture();
    s.touch.add(1, { x: 100, y: 100 }, s);
    movePartDrag(s, { x: 140, y: 150 });
    resizeEditorViewport(s, s.width, s.height - 48);
    expect(cancelPointers).not.toHaveBeenCalled();
    expect(s).toMatchObject({ ox: 0, oy: 0, height: 572 });
    expect(s.current.get('a')).toMatchObject({ x: 140, y: 150 });
    movePartDrag(s, { x: 160, y: 180 });
    finishPartDrag(s, true, 'cancelled');
    const base = s.design.parts[0];
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base, part: { ...base, x: 160, y: 180 } });
  });

  it.each(['mouse', 'orientation', 'pinch'] as const)('still cancels a %s resize', (kind) => {
    const s = fixture();
    if (kind !== 'mouse') s.touch.add(1, { x: 100, y: 100 }, s);
    if (kind === 'pinch') s.touch.add(2, { x: 150, y: 150 }, s);
    resizeEditorViewport(s, kind === 'orientation' ? s.width - 48 : s.width, s.height - 48);
    expect(cancelPointers).toHaveBeenCalledOnce();
  });
});
