// A flat background needs no iterative solver. Return null for textured/gradient regions.
export function uniformRepair(rgba: Uint8ClampedArray, coverage: Uint8ClampedArray): Uint8ClampedArray | null {
  let first = -1;
  let holes = false;
  for (let i = 0; i < rgba.length; i += 4) {
    if (coverage[i + 3]) {
      holes = true;
      continue;
    }
    if (first < 0) first = i;
    else if (
      rgba[i] !== rgba[first] ||
      rgba[i + 1] !== rgba[first + 1] ||
      rgba[i + 2] !== rgba[first + 2] ||
      rgba[i + 3] !== rgba[first + 3]
    )
      return null;
  }
  if (first < 0) return null;
  // Preserve the existing solver's treatment of noncanonical transparent RGB.
  if (!rgba[first + 3] && (rgba[first] || rgba[first + 1] || rgba[first + 2])) return null;
  const result = new Uint8ClampedArray(rgba);
  if (!holes) return result;
  for (let i = 0; i < result.length; i += 4) {
    if (!coverage[i + 3]) continue;
    result[i] = rgba[first];
    result[i + 1] = rgba[first + 1];
    result[i + 2] = rgba[first + 2];
    result[i + 3] = rgba[first + 3];
  }
  return result;
}
