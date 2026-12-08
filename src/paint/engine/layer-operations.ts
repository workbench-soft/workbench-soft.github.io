export { canMergeDown, mergeDown, fillSelectionPixels } from './layer-raster-operations.js';

// A cached thumbnail canvas cannot be attached to two layer rows at once.
export function copyThumbnail(source: HTMLCanvasElement, makeCanvas: () => HTMLCanvasElement) {
  const copy = makeCanvas();
  copy.width = source.width;
  copy.height = source.height;
  copy.className = 'layer-thumb';
  copy.setAttribute('aria-hidden', 'true');
  copy.getContext('2d')!.drawImage(source, 0, 0);
  return copy;
}
