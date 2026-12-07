import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { finish, cancelPointers } from './pointer-edit.ts';
import { TouchGesture } from './pinch-gesture.ts';
import { updateFeedback } from './feedback-ui.ts';
import { leaveSceneEditing } from './run-phase-ui.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>() }));
vi.mock('./viewport.ts', () => ({ world: vi.fn<() => void>(), hit: vi.fn<() => void>() }));
vi.mock('./actions.ts', () => ({ place: vi.fn<() => void>() }));
vi.mock('./connection-actions.ts', () => ({ connectPart: vi.fn<() => void>() }));

function dragged(sent = true) {
  const base = { id: 'part', kind: 'ball' as const, x: 10, y: 20, a: 0 };
  return {
    connected: true,
    running: false,
    phase: 'edit',
    selected: base.id,
    selectedIds: new Set([base.id]),
    design: { parts: [base], links: [] },
    drag: { id: base.id, x: 10, y: 20, startX: 10, startY: 20, base: { ...base } },
    current: new Map([[base.id, { ...base, x: 80, y: 90 }]]),
    send: vi.fn<(value: object) => boolean>(() => sent),
    invalidate: vi.fn<() => void>(),
    samples: [],
    pan: null,
    turning: null,
    touch: new TouchGesture(),
    activePointer: 1,
    ghost: null,
    mechanicalSnap: false,
    gridStep: 0,
    board: {
      hasPointerCapture: vi.fn<(id: number) => boolean>(() => true),
      releasePointerCapture: vi.fn<() => void>(),
    },
  } as unknown as EditorState;
}

afterEach(() => vi.clearAllMocks());
describe('part drag settlement', () => {
  it('submits one atomic edit with the original pose precondition', () => {
    const s = dragged();
    finish(s, true);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base: { id: 'part', kind: 'ball', x: 10, y: 20, a: 0 },
      part: { id: 'part', kind: 'ball', x: 80, y: 90, a: 0 },
    });
    expect(s.drag).toBeNull();
  });
  it('restores authority when durable enqueue refuses the move', () => {
    const s = dragged(false);
    finish(s, true);
    expect(s.send).toHaveBeenCalledOnce();
    expect(s.current.get('part')).toEqual(s.design.parts[0]);
    expect(s.drag).toBeNull();
  });
  it('cancels without sending, clears every pointer, and releases capture', () => {
    const s = dragged();
    s.touch.add(1, { x: 0, y: 0 }, { scale: 1, ox: 0, oy: 0 });
    cancelPointers(s, 'Connection lost.');
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.get('part')).toEqual(s.design.parts[0]);
    expect(s.touch.points.size).toBe(0);
    expect(s.activePointer).toBeNull();
    expect(s.board.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(updateFeedback).toHaveBeenCalledWith('notice', 'Connection lost.');
  });
  it('does not submit a disconnected, running or paused gesture', () => {
    for (const field of ['connected', 'running', 'phase'] as const) {
      const s = dragged();
      if (field === 'connected') s.connected = false;
      else if (field === 'running') s.running = true;
      else s.phase = 'paused';
      finish(s, true);
      expect(s.send).not.toHaveBeenCalled();
      expect(s.current.get('part')).toEqual(s.design.parts[0]);
    }
  });
  it('cancels a captured preview and link tool on the authoritative first Step', () => {
    const s = dragged();
    Object.assign(s, { phase: 'edit', tool: 'link', firstLink: 'part' });
    leaveSceneEditing(s, 'paused');
    expect(s.send).not.toHaveBeenCalled();
    expect(s.current.get('part')).toEqual(s.design.parts[0]);
    expect(s.board.releasePointerCapture).toHaveBeenCalledWith(1);
    expect(s).toMatchObject({ drag: null, activePointer: null, firstLink: '', tool: 'select' });
  });
});
