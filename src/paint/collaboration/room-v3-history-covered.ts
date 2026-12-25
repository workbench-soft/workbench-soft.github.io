import type { LayerHistory } from './room-v3-layer-history-types';
import type { RasterHistory } from './room-v3-raster-history-types';

type Histories = { raster?: RasterHistory; layers?: LayerHistory };
type Applied = { id: string; layerId: string; revision: number };

/** A stroke under a result that is still applied can't be undone on its own. */
export const underAppliedResult = (layers: LayerHistory) => (layerId: string, revision: number) =>
  appliedResults(layers).some((step) => step.layerId === layerId && step.revision > revision);

const appliedResults = (layers?: LayerHistory): Applied[] =>
  (layers?.steps ?? []).flatMap(({ id, revision, result, undoneAt }) =>
    result && undoneAt === undefined ? [{ id, revision, layerId: result.layerId }] : [],
  );
const appliedStrokes = (raster?: RasterHistory): Applied[] =>
  (raster?.chains ?? []).flatMap(({ layerId, steps, cursor }) =>
    steps.slice(0, cursor).map(({ id, revision }) => ({ id, layerId, revision })),
  );

function underLost(before: readonly Applied[], next: readonly Applied[]) {
  const kept = new Set(next.map(({ id }) => id));
  const lost = before.filter(({ id }) => !kept.has(id));
  return (layerId: string, revision: number) =>
    lost.some((step) => step.layerId === layerId && step.revision > revision);
}

// The size limit drops the oldest step of one history. An older step of the
// other history on the same layer would then restore pixels under it.
export function dropCoveredSteps<T extends Histories>(before: Histories, next: T): T {
  const underResult = underLost(appliedResults(before.layers), appliedResults(next.layers));
  const underStroke = underLost(appliedStrokes(before.raster), appliedStrokes(next.raster));
  if (next.layers)
    next.layers.steps = next.layers.steps.filter(
      ({ result, revision }) => !result || !underStroke(result.layerId, revision),
    );
  if (!next.raster) return next;
  for (const chain of next.raster.chains) {
    const steps = chain.steps.filter(({ revision }) => !underResult(chain.layerId, revision));
    chain.cursor -= chain.steps.length - steps.length;
    chain.steps = steps;
  }
  next.raster.chains = next.raster.chains.filter((chain) => chain.steps.length);
  return next;
}
