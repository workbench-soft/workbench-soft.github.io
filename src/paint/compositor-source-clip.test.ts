import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  ['Apple Computer, Inc.', 'Safari'],
  ['Google Inc.', 'Chrome'],
  ['', 'Firefox'],
])('clips a dirty update and draws the whole layer for %s %s', async (vendor, userAgent) => {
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
  expect(ctx.drawImage).toHaveBeenCalledExactlyOnceWith(canvas, 0, 0);
  expect(ctx.restore).toHaveBeenCalledOnce();
});
