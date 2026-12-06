import type { DirtyRegion } from './dirty-region';

// Rebuild only the changed area from the immutable undo base, then apply the
// accumulated stroke once. Masking a scratch surface preserves soft edges.
export function createStrokeCompositor(
  makeCanvas: () => HTMLCanvasElement,
  layer: HTMLCanvasElement,
  mask: HTMLCanvasElement,
) {
  const scratchCanvas = makeCanvas();
  return function composite(
    ctx: CanvasRenderingContext2D,
    before: CanvasImageSource,
    erase: boolean,
    opacity: number,
    selected: boolean,
    region: DirtyRegion | null = null,
  ) {
    const { x, y, w, h } = region ?? { x: 0, y: 0, w: layer.width, h: layer.height };
    if (!w || !h) return;
    const draw = (target: CanvasRenderingContext2D, source: CanvasImageSource) => {
      if (region) target.drawImage(source, x, y, w, h, x, y, w, h);
      else target.drawImage(source, 0, 0);
    };
    ctx.clearRect(x, y, w, h);
    draw(ctx, before);
    if (selected) {
      if (scratchCanvas.width !== w || scratchCanvas.height !== h) {
        scratchCanvas.width = w;
        scratchCanvas.height = h;
      }
      const scratch = scratchCanvas.getContext('2d');
      if (!scratch) throw new Error('Canvas 2D context is unavailable.');
      scratch.clearRect(0, 0, w, h);
      const copy = (source: CanvasImageSource) => {
        if (region) scratch.drawImage(source, x, y, w, h, 0, 0, w, h);
        else scratch.drawImage(source, 0, 0);
      };
      copy(layer);
      scratch.globalCompositeOperation = 'destination-in';
      copy(mask);
      scratch.globalCompositeOperation = 'source-over';
    }
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
    if (selected) ctx.drawImage(scratchCanvas, x, y);
    else draw(ctx, layer);
    ctx.restore();
  };
}
