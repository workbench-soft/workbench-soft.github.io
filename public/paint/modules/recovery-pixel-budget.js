// Generated from src/paint/engine/recovery-pixel-budget.ts. Do not edit directly.
const usage = new WeakMap();
const maxBytes = 384 * 1024 * 1024;

export function reserveRecoveryPixels(pixels, width, height, limit = maxBytes) {
  const bytes = (usage.get(pixels) ?? 0) + width * height * 4;
  if (bytes > limit) throw Error('Project history is too large to restore safely.');
  usage.set(pixels, bytes);
}
