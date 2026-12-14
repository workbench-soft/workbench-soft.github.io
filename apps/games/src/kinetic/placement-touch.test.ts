import { beforeEach, describe, expect, it, vi } from 'vitest';
import { beginTouch, deferTouchTap, endTouch } from './pointer-touch.ts';
import { editAtPointer } from './pointer-edit.ts';
import { placementState, setPlacementAngle } from './placement-test-support.ts';
import { armPlacement } from './placement-draft.ts';
import type { EditorState } from './state.ts';

vi.mock('./pointer-edit.ts', () => ({ editAtPointer: vi.fn<() => void>(), finish: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./placement-ui.ts', () => ({ updatePlacement: vi.fn<() => void>() }));
const event = { pointerId: 7, pointerType: 'touch', clientX: 350, clientY: 220 } as PointerEvent;
const begin = (s: EditorState) => {
  beginTouch(s, event);
  deferTouchTap(s, event);
};
beforeEach(() => vi.clearAllMocks());

function tapState(onBoard = true) {
  const s = placementState();
  Object.assign(s.board, { ownerDocument: { elementFromPoint: () => (onBoard ? s.board : null) } });
  return s;
}

describe('Touch placement context', () => {
  it('submits a stationary tap only on release and ignores a cancelled touch', () => {
    const s = tapState();
    begin(s);
    expect(editAtPointer).not.toHaveBeenCalled();
    expect(s.ghost).toEqual({ x: event.clientX, y: event.clientY });
    endTouch(s, event, true);
    expect(editAtPointer).toHaveBeenCalledExactlyOnceWith(s, event);
    begin(s);
    endTouch(s, event, false);
    expect(editAtPointer).toHaveBeenCalledOnce();
  });
  it('cancels when the draft, actor, socket or revision changes while the finger is down', () => {
    const changes = [
      (s: EditorState) => {
        setPlacementAngle(s, '90');
      },
      (s: EditorState) => {
        armPlacement(s, null);
        armPlacement(s, 'ramp');
      },
      (s: EditorState) => {
        s.member!.participantId = 'another';
      },
      (s: EditorState) => {
        s.socket = {} as WebSocket;
      },
      (s: EditorState) => {
        s.revision = { ...s.revision!, rev: 6 };
      },
    ];
    for (const change of changes) {
      const s = tapState();
      begin(s);
      change(s);
      endTouch(s, event, true);
    }
    expect(editAtPointer).not.toHaveBeenCalled();
  });
  it('ignores a release over a control covering the board', () => {
    const s = tapState(false);
    begin(s);
    endTouch(s, event, true);
    expect(editAtPointer).not.toHaveBeenCalled();
    expect(s.placement).toBe('ramp');
    expect(s.ghost).toBeNull();
  });
  it('does not place during a two-finger gesture', () => {
    const s = tapState();
    begin(s);
    beginTouch(s, { ...event, pointerId: 8, clientX: 400 } as PointerEvent);
    endTouch(s, event, true);
    expect(editAtPointer).not.toHaveBeenCalled();
  });
  it('places a dragged preview at the final single-finger position', () => {
    const s = tapState();
    begin(s);
    const release = { ...event, clientX: 390, clientY: 260 } as PointerEvent;
    endTouch(s, release, true);
    expect(editAtPointer).toHaveBeenCalledExactlyOnceWith(s, release);
  });
  it('does not create a link from a moved touch', () => {
    const s = tapState();
    armPlacement(s, null);
    s.tool = 'link';
    begin(s);
    endTouch(s, { ...event, clientX: 390 } as PointerEvent, true);
    expect(editAtPointer).not.toHaveBeenCalled();
  });
});
