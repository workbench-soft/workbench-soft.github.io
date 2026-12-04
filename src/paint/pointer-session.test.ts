import { describe, expect, it, vi } from 'vitest';
import {
  beginPointerSession,
  movePointerSession,
  endPointerSession,
  cancelPointerSession,
} from './engine/pointer-session';
import type { SessionGesture, SessionPointer, PointerSessionPorts } from './engine/pointer-session-types';

function fixture() {
  const state = { loading: false, gesture: null as SessionGesture | null };
  const touches = new Set<number>();
  const calls: string[] = [];
  const effect = (name: string) =>
    vi.fn(() => {
      calls.push(name);
    });
  const ports = {
    state: () => state,
    touches,
    beginNavigation: vi.fn((_event: SessionPointer, _cancel: () => void) => 'draw' as 'draw' | 'navigate' | 'defer'),
    moveNavigation: vi.fn(() => false),
    endNavigation: vi.fn(() => false),
    resetNavigation: effect('reset'),
    cancelGesture: effect('cancel'),
    capture: effect('capture'),
    releaseCapture: vi.fn((_id: number) => {
      calls.push('release');
    }),
    clearPointer: effect('pointer'),
    clearHover: effect('hover'),
    refreshNavigation: effect('refresh'),
    resize: effect('resize'),
    start: effect('start'),
    modifiers: effect('modifiers'),
    syncModifiers: effect('sync'),
    move: effect('move'),
    track: effect('track'),
    queue: effect('queue'),
    finish: effect('finish'),
    stopMotion: effect('stop'),
  } satisfies PointerSessionPorts<SessionPointer>;
  return { state, touches, calls, ports };
}
const pen = { pointerId: 1, pointerType: 'pen' };
const touch = { pointerId: 2, pointerType: 'touch' };

describe('Paint pointer session routing', () => {
  it('keeps project loading and active touch navigation exclusive with pen input', () => {
    const f = fixture();
    f.state.loading = true;
    beginPointerSession(pen, f.ports);
    f.state.loading = false;
    f.touches.add(2);
    beginPointerSession(pen, f.ports);
    expect(f.ports.start).not.toHaveBeenCalled();
    f.touches.clear();
    f.state.gesture = { kind: 'brush', pointerId: 1 };
    beginPointerSession(touch, f.ports);
    expect(f.ports.beginNavigation).not.toHaveBeenCalled();
  });
  it('cancels a touch drawing before capturing multi-touch navigation', () => {
    const f = fixture();
    f.state.gesture = { pointerId: 1, kind: 'brush' };
    f.touches.add(1);
    f.ports.beginNavigation.mockImplementation((_event, cancel) => {
      cancel();
      return 'navigate';
    });
    beginPointerSession(touch, f.ports);
    expect(f.calls).toEqual(['cancel', 'pointer', 'capture', 'refresh']);
    expect(f.ports.cancelGesture).toHaveBeenCalledWith(1);
    expect(f.ports.start).not.toHaveBeenCalled();
  });
  it('captures deferred taps without starting an edit and initializes drawing modifiers after start', () => {
    const f = fixture();
    f.ports.beginNavigation.mockReturnValue('defer');
    beginPointerSession(touch, f.ports);
    expect(f.calls).toEqual(['capture']);
    f.calls.length = 0;
    beginPointerSession(pen, f.ports);
    expect(f.calls).toEqual(['start', 'modifiers']);
  });
  it('routes primary drawing samples and immediate pan without accepting unrelated pointers', () => {
    const f = fixture();
    f.state.gesture = { pointerId: 1, kind: 'brush' };
    movePointerSession({ ...pen, pointerId: 3 }, f.ports);
    expect(f.calls).toEqual([]);
    movePointerSession(pen, f.ports);
    expect(f.calls).toEqual(['track', 'queue']);
    f.calls.length = 0;
    f.state.gesture.kind = 'pan';
    movePointerSession(pen, f.ports);
    expect(f.calls).toEqual(['sync', 'move']);
  });
  it('lets touch navigation consume motion and ignores untracked touch hover', () => {
    const f = fixture();
    movePointerSession(touch, f.ports);
    f.touches.add(2);
    f.ports.moveNavigation.mockReturnValue(true);
    movePointerSession(touch, f.ports);
    movePointerSession(pen, f.ports);
    expect(f.ports.moveNavigation).toHaveBeenCalledOnce();
    expect(f.calls).toEqual([]);
  });
  it('finishes drawing only when touch completion did not consume the event', () => {
    const f = fixture();
    f.ports.endNavigation.mockReturnValue(true);
    endPointerSession(touch, true, f.ports);
    expect(f.ports.finish).not.toHaveBeenCalled();
    f.ports.endNavigation.mockReturnValue(false);
    endPointerSession(pen, false, f.ports);
    expect(f.ports.finish).toHaveBeenCalledWith(pen, false);
  });
  it('clears all state and releases each captured pointer after cancelling the active edit', () => {
    const f = fixture();
    f.touches.add(1).add(2);
    f.state.gesture = { pointerId: 1, kind: 'brush' };
    cancelPointerSession(f.ports);
    expect(f.calls).toEqual(['stop', 'cancel', 'release', 'release', 'reset', 'pointer', 'hover', 'refresh', 'resize']);
    expect(f.touches.size).toBe(0);
    expect(f.ports.releaseCapture.mock.calls).toEqual([[1], [2]]);
  });
});
