// Generated from src/paint/engine/layer-operations.ts. Do not edit directly.
export { canMergeDown, mergeDown, fillSelectionPixels } from './layer-raster-operations.js';

export function copyThumbnail(source, makeCanvas) {
  const copy = makeCanvas();
  copy.width = source.width;
  copy.height = source.height;
  copy.className = 'layer-thumb';
  copy.setAttribute('aria-hidden', 'true');
  copy.getContext('2d').drawImage(source, 0, 0);
  return copy;
}
