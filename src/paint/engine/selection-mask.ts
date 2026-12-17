type Draw = (context: CanvasRenderingContext2D) => void;

export function selectionFeatherRadius(value: unknown) {
  return Math.max(0, Math.min(64, Math.round(Number(value) || 0)));
}

// Feather the new operand only; never soften existing selection coverage.
export function compositeSelection(
  mask: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  draw: Draw,
  mode: string,
  radius: number,
  makeCanvas: () => HTMLCanvasElement,
  feather: (mask: HTMLCanvasElement, radius: number) => HTMLCanvasElement,
) {
  context.save();
  try {
    if (mode === 'replace') context.clearRect(0, 0, mask.width, mask.height);
    context.globalCompositeOperation = mode === 'subtract' ? 'destination-out' : 'source-over';
    if (radius > 0) {
      const operand = makeCanvas();
      operand.width = mask.width;
      operand.height = mask.height;
      draw(operand.getContext('2d')!);
      context.drawImage(feather(operand, radius), 0, 0);
    } else draw(context);
  } finally {
    context.restore();
  }
}
