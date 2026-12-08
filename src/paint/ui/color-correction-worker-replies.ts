import { plainCorrectionObject } from '../engine/color-correction-schema';
import { scopeBins, scopeColumns, vectorBins, type ColorScopeInput } from '../engine/color-correction-scope-types';
import type { PreviewPixels, PreviewRequest } from './color-correction-preview-job';
import type { ScopeResult, ScopeView } from './color-correction-scope-job';

export function admitPreviewPixels(
  source: ColorScopeInput,
  view: PreviewRequest,
  value: unknown,
): value is PreviewPixels {
  if (!plainCorrectionObject(value)) return false;
  const matches = (requested: boolean, frame: unknown) =>
    requested ? frame instanceof Uint8ClampedArray && frame.length === source.pixels.length : frame === undefined;
  return matches(!!view.before, value.before) && matches(!!view.after, value.after);
}

function boundedNumber(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max;
}

function density(value: unknown, length: number, covered: number, tolerance: number) {
  if (!(value instanceof Float64Array) || value.length !== length) return false;
  let total = 0;
  for (const count of value) {
    if (!boundedNumber(count, covered + tolerance)) return false;
    total += count;
  }
  return Math.abs(total - covered) <= tolerance;
}

function admitClipping(value: unknown, covered: number, tolerance: number) {
  if (!plainCorrectionObject(value)) return false;
  const { black, white, channelLow, channelHigh } = value;
  return (
    boundedNumber(black, covered) &&
    boundedNumber(white, covered) &&
    boundedNumber(channelLow, covered) &&
    boundedNumber(channelHigh, covered) &&
    black <= channelLow &&
    white <= channelHigh &&
    black + white <= covered + tolerance
  );
}

export function admitScopeResult(
  source: Pick<ColorScopeInput, 'width' | 'height'>,
  _view: ScopeView,
  value: unknown,
): value is ScopeResult {
  const max = source.width * source.height;
  if (
    !plainCorrectionObject(value) ||
    !plainCorrectionObject(value.histograms) ||
    !plainCorrectionObject(value.parade) ||
    !boundedNumber(value.coveredPixels, max)
  )
    return false;
  const covered = value.coveredPixels;
  // Positive weights are summed in pixel order and in bin order. Allow their accumulated rounding error.
  const tolerance = 4 * Number.EPSILON * max * covered;
  const columns = scopeColumns * scopeBins;
  const { histograms, parade, clipping } = value;
  return (
    admitClipping(clipping, covered, tolerance) &&
    ['red', 'green', 'blue', 'luma'].every((key) => density(histograms[key], scopeBins, covered, tolerance)) &&
    ['red', 'green', 'blue'].every((key) => density(parade[key], columns, covered, tolerance)) &&
    density(value.waveform, columns, covered, tolerance) &&
    density(value.vectorscope, vectorBins * vectorBins, covered, tolerance)
  );
}
