import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackPanelPointer } from './panel-pointer-track.ts';

const pointer = (type: string, pointerId = 7) => Object.assign(new Event(type), { pointerId }) as PointerEvent;
class Handle extends EventTarget {
  captured = -1;
  released = 0;
  setPointerCapture(id: number) {
    this.captured = id;
  }
  hasPointerCapture(id: number) {
    return this.captured === id;
  }
  releasePointerCapture(id: number) {
    this.captured = -1;
    this.released++;
    this.dispatchEvent(pointer('lostpointercapture', id));
  }
}
function session(failCapture = false) {
  const surface = new EventTarget();
  const handle = new Handle();
  vi.stubGlobal('HTMLElement', Handle);
  vi.stubGlobal('window', surface);
  const callbacks = {
    move: vi.fn<(event: PointerEvent) => void>(),
    end: vi.fn<(event: PointerEvent) => void>(),
    cancel: vi.fn<() => void>(),
  };
  if (failCapture)
    handle.setPointerCapture = () => {
      throw new Error('not an active pointer');
    };
  let cancel: () => void = callbacks.cancel;
  handle.addEventListener('pointerdown', (event) => {
    cancel = trackPanelPointer(event as PointerEvent, callbacks);
  });
  handle.dispatchEvent(pointer('pointerdown'));
  return { surface, handle, callbacks, cancel };
}
afterEach(() => vi.unstubAllGlobals());

describe('Panel pointer session lifecycle', () => {
  it('tracks only the captured pointer and finishes once without a lost-capture cancellation', () => {
    const { surface, handle, callbacks, cancel } = session();
    surface.dispatchEvent(pointer('pointermove', 99));
    surface.dispatchEvent(pointer('pointerup', 99));
    surface.dispatchEvent(pointer('pointercancel', 99));
    expect(callbacks.move).not.toHaveBeenCalled();
    surface.dispatchEvent(pointer('pointermove'));
    expect(callbacks.move).toHaveBeenCalledOnce();
    surface.dispatchEvent(pointer('pointerup'));
    surface.dispatchEvent(pointer('pointerup'));
    cancel();
    expect(callbacks.end).toHaveBeenCalledOnce();
    expect(callbacks.cancel).not.toHaveBeenCalled();
    expect(handle.released).toBe(1);
  });

  it.each(['pointercancel', 'lostpointercapture', 'blur'])('cancels on %s and removes every listener', (type) => {
    const { surface, handle, callbacks, cancel } = session();
    if (type === 'lostpointercapture') handle.releasePointerCapture(7);
    else surface.dispatchEvent(pointer(type));
    surface.dispatchEvent(pointer('pointermove'));
    surface.dispatchEvent(pointer('pointerup'));
    surface.dispatchEvent(new Event('blur'));
    cancel();
    expect(callbacks.cancel).toHaveBeenCalledOnce();
    expect(callbacks.move).not.toHaveBeenCalled();
    expect(callbacks.end).not.toHaveBeenCalled();
    expect(handle.released).toBe(1);
  });

  it('consumes Escape before cancelling so the containing sheet stays open', () => {
    const { surface, callbacks } = session();
    const escape = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Escape' });
    const stop = vi.spyOn(escape, 'stopPropagation');
    surface.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Tab' }));
    expect(callbacks.cancel).not.toHaveBeenCalled();
    surface.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(stop).toHaveBeenCalledOnce();
    expect(callbacks.cancel).toHaveBeenCalledOnce();
  });

  it('returns an idempotent cancellation closure and rolls back a refused capture', () => {
    for (const fail of [false, true]) {
      const { surface, callbacks, cancel } = session(fail);
      cancel();
      cancel();
      surface.dispatchEvent(pointer('pointerup'));
      expect(callbacks.cancel).toHaveBeenCalledOnce();
      expect(callbacks.end).not.toHaveBeenCalled();
    }
  });
});
