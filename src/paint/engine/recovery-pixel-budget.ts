const usage = new WeakMap<object, number>();
const maxBytes = 384 * 1024 * 1024;

// One restore operation shares its pixel map across original, current, undo and redo.
// Reserve before canvas allocation, including legacy snapshots without pixel IDs.
export function reserveRecoveryPixels(pixels: object, width: number, height: number, limit = maxBytes) {
  const bytes = (usage.get(pixels) ?? 0) + width * height * 4;
  if (bytes > limit) throw Error('Project history is too large to restore safely.');
  usage.set(pixels, bytes);
}
