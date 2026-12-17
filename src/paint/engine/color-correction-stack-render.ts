import { renderColorCorrection } from './color-correction-raster.js';
import { correctionMaskPreview } from './color-correction-mask-preview.js';
import { correctionMaskTile } from './color-correction-mask-tiles.js';
import type { CorrectionRecord } from './color-correction-stack.js';
import type { CorrectionMask } from './color-correction-mask.js';

type Size = { width: number; height: number };
type Region = { x: number; y: number; w: number; h: number };

function renderRecords(
  source: Uint8ClampedArray,
  records: readonly CorrectionRecord[],
  width: number,
  coverage: (mask: CorrectionMask) => Uint8Array,
  output: Uint8ClampedArray<ArrayBuffer> = new Uint8ClampedArray(source.length),
) {
  const enabled = records.filter((record) => record.enabled);
  if (!enabled.length) {
    output.set(source);
    return output;
  }
  let previous = source;
  let scratch: Uint8ClampedArray | undefined;
  for (let i = 0; i < enabled.length; i++) {
    const item = enabled[i]!;
    const next = i % 2 ? (scratch ??= new Uint8ClampedArray(source.length)) : output;
    renderColorCorrection(previous, item.recipe, item.mask ? coverage(item.mask) : undefined, next, width);
    previous = next;
  }
  if (previous !== output) output.set(previous);
  return output;
}

export function renderCorrectionRecordTile(
  source: Uint8ClampedArray,
  records: readonly CorrectionRecord[],
  region: Region,
  output?: Uint8ClampedArray<ArrayBuffer>,
) {
  return renderRecords(source, records, region.w, (mask) => correctionMaskTile(mask, region), output);
}

export function renderCorrectionRecordPreview(
  source: Uint8ClampedArray,
  preview: Size,
  image: Size,
  records: readonly CorrectionRecord[],
) {
  if (
    !Number.isSafeInteger(preview.width) ||
    !Number.isSafeInteger(preview.height) ||
    preview.width < 1 ||
    preview.height < 1 ||
    preview.width * preview.height > 512 * 512 ||
    source.length !== preview.width * preview.height * 4
  )
    throw new RangeError('Invalid color correction preview.');
  return renderRecords(source, records, preview.width, (mask) => correctionMaskPreview(mask, image, preview));
}
