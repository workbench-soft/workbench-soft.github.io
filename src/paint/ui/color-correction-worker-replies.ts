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

function density(value: unknown, length: number, max: number) {
  return value instanceof Float64Array && value.length === length && value.every((count) => boundedNumber(count, max));
}

export function admitScopeResult(source: ColorScopeInput, _view: ScopeView, value: unknown): value is ScopeResult {
  if (
    !plainCorrectionObject(value) ||
    !plainCorrectionObject(value.histograms) ||
    !plainCorrectionObject(value.parade) ||
    !plainCorrectionObject(value.clipping) ||
    !boundedNumber(value.coveredPixels, source.width * source.height)
  )
    return false;
  const max = source.width * source.height;
  const columns = scopeColumns * scopeBins;
  const { histograms, parade, clipping } = value;
  return (
    ['red', 'green', 'blue', 'luma'].every((key) => density(histograms[key], scopeBins, max)) &&
    ['red', 'green', 'blue'].every((key) => density(parade[key], columns, max)) &&
    density(value.waveform, columns, max) &&
    density(value.vectorscope, vectorBins * vectorBins, max) &&
    ['black', 'white', 'channelLow', 'channelHigh'].every((key) => boundedNumber(clipping[key], max))
  );
}
