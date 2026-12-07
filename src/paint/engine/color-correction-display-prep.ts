import type { DirtyRegion } from './dirty-region.js';

type Size = { width: number; height: number };
type Render<T> = (
  display: CanvasRenderingContext2D,
  size: Size,
  layers: readonly T[],
  makeCanvas: () => HTMLCanvasElement,
  region: DirtyRegion,
) => unknown;

// Created only by the optional renderer. Never load or allocate on editor startup.
export function createCorrectionDisplayPreparer<T>(render: Render<T>, tilePixels: number) {
  return async function prepareCorrectionDisplay(
    layers: readonly T[],
    size: Size,
    makeCanvas: () => HTMLCanvasElement,
    assertCurrent: () => void,
  ): Promise<HTMLCanvasElement> {
    const canvas = makeCanvas();
    canvas.width = size.width;
    canvas.height = size.height;
    const display = canvas.getContext('2d');
    if (!display) throw new Error('Correction canvas unavailable.');
    const rows = Math.max(1, Math.floor(tilePixels / size.width));
    for (let y = 0; y < size.height; y += rows) {
      assertCurrent();
      render(display, size, layers, makeCanvas, { x: 0, y, w: size.width, h: Math.min(rows, size.height - y) });
      if (y + rows < size.height) await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
    assertCurrent();
    return canvas;
  };
}
