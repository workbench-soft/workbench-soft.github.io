// Generated from src/paint/engine/shared-masked-result.ts. Do not edit directly.
export function sharedMaskedResult(layer, original, pixels, x, y) {
  const context = original.getContext('2d');
  if (!context) throw new Error('The original result pixels are unavailable.');
  const before = context.getImageData(x, y, pixels.width, pixels.height).data;
  const mask = new Uint8Array(pixels.width * pixels.height);
  for (let i = 0; i < mask.length; i++)
    for (let channel = 0; channel < 4; channel++)
      if (before[i * 4 + channel] !== pixels.data[i * 4 + channel]) {
        mask[i] = 255;
        break;
      }
  const object = { text: null };
  for (const key of ['objectLayer', 'objectSourceKey', 'objectOrigin'])
    if (layer[key] !== undefined) Object.assign(object, { [key]: layer[key] });
  return {
    results: [
      {
        layerId: layer.layerKey,
        region: { x, y, w: pixels.width, h: pixels.height },
        pixels: pixels.data,
        mask,
        object,
      },
    ],
  };
}
