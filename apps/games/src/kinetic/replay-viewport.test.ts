import { afterEach, describe, expect, it, vi } from 'vitest';
import { observeReplayViewport } from './replay-viewport.ts';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  let notify!: () => void;
  const disconnect = vi.fn<() => void>();
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        notify = callback;
      }
      observe = vi.fn<(target: Element) => void>();
      disconnect = disconnect;
    },
  );
  const rect = { width: 640, height: 320 },
    surface = { isConnected: true, getBoundingClientRect: vi.fn<() => typeof rect>(() => rect) },
    renderer = { resize: vi.fn<(width: number, height: number) => void>() };
  const stop = observeReplayViewport(surface as unknown as HTMLCanvasElement, renderer);
  return { notify: () => notify(), disconnect, rect, surface, renderer, stop };
}

describe('replay viewport lifetime', () => {
  it('measures once, skips identical notifications and updates size or pixel density', () => {
    const f = fixture();
    expect(f.renderer.resize).toHaveBeenCalledExactlyOnceWith(640, 320);
    f.notify();
    expect(f.renderer.resize).toHaveBeenCalledTimes(1);
    f.rect.width = 320;
    f.notify();
    expect(f.renderer.resize).toHaveBeenLastCalledWith(320, 320);
    vi.stubGlobal('devicePixelRatio', 2);
    f.notify();
    expect(f.renderer.resize).toHaveBeenCalledTimes(3);
    vi.stubGlobal('devicePixelRatio', 4);
    f.notify();
    expect(f.renderer.resize).toHaveBeenCalledTimes(3);
    f.stop();
  });
  it('ignores an already queued observation after removal and disposal', () => {
    const f = fixture();
    f.surface.isConnected = false;
    f.surface.getBoundingClientRect.mockImplementation(() => {
      throw Error('Detached preview must not be measured');
    });
    expect(() => f.notify()).not.toThrow();
    f.stop();
    f.surface.isConnected = true;
    expect(() => f.notify()).not.toThrow();
    expect(f.disconnect).toHaveBeenCalledOnce();
    expect(f.renderer.resize).toHaveBeenCalledTimes(1);
    expect(f.surface.getBoundingClientRect).toHaveBeenCalledTimes(1);
  });
});
