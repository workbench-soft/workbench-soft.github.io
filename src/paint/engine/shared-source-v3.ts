import {
  captureSharedSource,
  sharedSourceSummary,
  type SharedSourceState,
  type SharedSourceCache,
  type ShareableLayer,
} from './shared-source-capture.js';
import { correctionRecords } from './color-correction-stack-ops.js';
import { validateLayerCorrection, type CorrectableLayer } from './color-correction-layer.js';
import { validateCompositionStack } from './color-correction-composition-stack.js';
import type { CorrectionStack } from './color-correction-stack.js';
import type { ShareSource } from '../collaboration/share-source-types';

export type VersionedSourceState = Omit<SharedSourceState, 'layers'> & {
  layers: readonly (ShareableLayer & CorrectableLayer)[];
  compositionCorrection?: CorrectionStack;
};

export function hasSourceCorrections(state: VersionedSourceState) {
  return !!state.compositionCorrection || state.layers.some((layer) => layer.colorCorrection !== undefined);
}

export function correctedSourceSummary(state: VersionedSourceState, cache: SharedSourceCache) {
  const base = sharedSourceSummary(state, cache);
  let adjustments = state.compositionCorrection?.records.length ?? 0;
  let correctionMasks = 0,
    correctionMaskBytes = 0;
  for (const layer of state.layers) {
    const records = correctionRecords(layer.colorCorrection);
    adjustments += records.length;
    for (const record of records) {
      if (!record.mask) continue;
      correctionMasks++;
      correctionMaskBytes += record.mask.width * record.mask.height * 4;
    }
  }
  // A conservative estimate: identical masks may deduplicate during staging.
  return { ...base, bytes: base.bytes + correctionMaskBytes, adjustments, correctionMasks, correctionMaskBytes };
}

export function captureCorrectedSource(state: VersionedSourceState, cache: SharedSourceCache): ShareSource {
  const captured = captureSharedSource(state, cache);
  return {
    ...captured,
    layers: captured.layers.map((layer, index) => {
      const correction = state.layers[index]!.colorCorrection;
      return correction
        ? { ...layer, colorCorrection: validateLayerCorrection(structuredClone(correction), state) }
        : layer;
    }),
    ...(state.compositionCorrection
      ? {
          compositionCorrection: validateCompositionStack(structuredClone(state.compositionCorrection), state),
        }
      : {}),
  };
}
