export function eraseSelectedPixels(context: CanvasRenderingContext2D, mask: CanvasImageSource) {
  context.save();
  try {
    context.globalCompositeOperation = 'destination-out';
    context.drawImage(mask, 0, 0);
  } finally {
    context.restore();
  }
}

export function invertSelectionPixels(context: CanvasRenderingContext2D, width: number, height: number) {
  context.save();
  try {
    context.globalCompositeOperation = 'xor';
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
  } finally {
    context.restore();
  }
}
