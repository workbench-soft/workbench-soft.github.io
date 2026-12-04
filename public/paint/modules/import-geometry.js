// Generated from src/paint/engine/import-geometry.ts. Do not edit directly.
export function fitImportedLayer(sourceWidth, sourceHeight, width, height) {
  const scale = Math.min(1, width / sourceWidth, height / sourceHeight);
  const x = (width - sourceWidth * scale) / 2;
  const y = (height - sourceHeight * scale) / 2;
  return { scale, x, y };
}

export function canRetainImportedSource(currentPixels, sourceWidth, sourceHeight, width, height, maxLayerPixels) {
  return currentPixels + sourceWidth * sourceHeight + width * height <= maxLayerPixels;
}
