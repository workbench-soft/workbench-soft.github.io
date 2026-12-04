// Generated from src/paint/engine/selection-lifecycle.ts. Do not edit directly.
export function eraseSelectedPixels(context, mask) {
  context.save();
  try {
    context.globalCompositeOperation = 'destination-out';
    context.drawImage(mask, 0, 0);
  } finally {
    context.restore();
  }
}

export function invertSelectionPixels(context, width, height) {
  context.save();
  try {
    context.globalCompositeOperation = 'xor';
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
  } finally {
    context.restore();
  }
}
