import { createLiquifyPreviewInput } from './liquify-preview-input.js';

export function sample(pointerId = 1, pointerType = 'mouse', clientX = 30, clientY = 40, button = 0) {
  return { pointerId, pointerType, clientX, clientY, button };
}

export function previewInputFixture() {
  const calls: unknown[][] = [];
  const frames = new Map<number, () => void>();
  const errors: unknown[] = [];
  let nextFrame = 0;
  const state = { enabled: true, failMove: false, failCapture: false };
  const geometry = { left: 10, top: 20, width: 100, height: 50, imageWidth: 400, imageHeight: 200 };
  const brush = { size: 32, strength: 0.7, feather: 0.5, mode: 'push' as const };
  const input = createLiquifyPreviewInput({
    enabled: () => state.enabled,
    geometry: () => geometry,
    brush: () => brush,
    stroke: {
      begin: (point, settings) => calls.push(['begin', point, { ...settings }]),
      move(point) {
        if (state.failMove) throw new Error('Stale target');
        calls.push(['move', point]);
      },
      finish: () => calls.push(['finish']),
      discard() {
        calls.push(['discard']);
      },
    },
    capture(id) {
      if (state.failCapture) throw new Error('Capture failed');
      calls.push(['capture', id]);
    },
    release: (id) => calls.push(['release', id]),
    requestFrame(callback) {
      frames.set(++nextFrame, callback);
      return nextFrame;
    },
    cancelFrame: (id) => frames.delete(id),
    onError: (error) => errors.push(error),
  });
  return {
    input,
    calls,
    frames,
    errors,
    state,
    geometry,
    brush,
    tick() {
      const batch = [...frames.values()];
      frames.clear();
      for (const callback of batch) callback();
    },
  };
}
