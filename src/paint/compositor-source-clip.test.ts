import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  ['Apple Computer, Inc.', 'Safari', false],
  ['Google Inc.', 'Chrome', true],
  ['', 'Firefox', true],
])('clips writes and selects the correct source path for %s %s', async (vendor, userAgent, cropSource) => {
  vi.stubGlobal('navigator', { vendor, userAgent });
  const { renderLayersToCanvas } = await import('./engine/layer-compositor');
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  };
  const canvas = {} as HTMLCanvasElement;
  renderLayersToCanvas(
    ctx as unknown as CanvasRenderingContext2D,
    { width: 32, height: 32 },
    [{ visible: true, opacity: 1, blend: 'source-over', canvas }],
    { x: 2, y: 3, w: 4, h: 5 },
  );
  expect(ctx.rect).toHaveBeenCalledExactlyOnceWith(2, 3, 4, 5);
  expect(ctx.clip).toHaveBeenCalledOnce();
  expect(ctx.clearRect).toHaveBeenCalledExactlyOnceWith(2, 3, 4, 5);
  expect(ctx.drawImage).toHaveBeenCalledExactlyOnceWith(
    ...(cropSource ? [canvas, 2, 3, 4, 5, 2, 3, 4, 5] : [canvas, 0, 0]),
  );
  expect(ctx.restore).toHaveBeenCalledOnce();
});
