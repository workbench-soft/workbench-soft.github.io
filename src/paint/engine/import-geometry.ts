export function fitImportedLayer(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  const scale = Math.min(1, width / sourceWidth, height / sourceHeight);
  const x = (width - sourceWidth * scale) / 2;
  const y = (height - sourceHeight * scale) / 2;
  return { scale, x, y };
}

export function canRetainImportedSource(
  currentPixels: number,
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
  maxLayerPixels: number,
) {
  return currentPixels + sourceWidth * sourceHeight + width * height <= maxLayerPixels;
}
