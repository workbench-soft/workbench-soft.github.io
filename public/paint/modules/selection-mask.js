// Generated from src/paint/engine/selection-mask.ts. Do not edit directly.
export function selectionFeatherRadius(value) {
  return Math.max(0, Math.min(64, Math.round(Number(value) || 0)));
}
export function compositeSelection(mask, context, draw, mode, radius, makeCanvas, feather) {
  context.save();
  try {
    if (mode === 'replace') context.clearRect(0, 0, mask.width, mask.height);
    context.globalCompositeOperation = mode === 'subtract' ? 'destination-out' : 'source-over';
    if (radius > 0) {
      const operand = makeCanvas();
      operand.width = mask.width;
      operand.height = mask.height;
      draw(operand.getContext('2d'));
      context.drawImage(feather(operand, radius), 0, 0);
    } else draw(context);
  } finally {
    context.restore();
  }
}
