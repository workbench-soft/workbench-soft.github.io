import type { DocumentV2Edit, DocumentV2ObjectInput } from '../collaboration/document-v2-editor-types';
import type { ShareableLayer } from './shared-source-capture';

// Inpaint already blends its feathered selection into the captured source.
// Publish final RGBA only at changed pixels, including transparent replacements.
export function sharedMaskedResult(
  layer: ShareableLayer,
  original: HTMLCanvasElement,
  pixels: ImageData,
  x: number,
  y: number,
): DocumentV2Edit {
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
  const object: DocumentV2ObjectInput = { text: null };
  for (const key of ['objectLayer', 'objectSourceKey', 'objectOrigin'] as const)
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
