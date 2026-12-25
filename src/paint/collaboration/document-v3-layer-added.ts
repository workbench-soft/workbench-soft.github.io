import type { CorrectionEntry } from './document-v3-correction-schema';
import { correctionItemKey, layerItemKey } from './document-v3-layer-items';
import type { LayerChange, LayerEditSnapshot, LayerWriter } from './document-v3-layer-fields';

/** A new layer belongs to its writer. Undo deletes it, so it counts as a change of `deleted`. */
export function addedLayers(before: LayerEditSnapshot, after: LayerEditSnapshot, writer: LayerWriter): LayerChange[] {
  return after.raster.layers
    .filter((layer) => !before.items.has(layer.id))
    .map((layer) => {
      if (layer.createdBy !== writer.memberId || layer.deleted) throw new Error('Unsupported layer edit.');
      const newItem = after.items.get(layerItemKey(layer.id, 'deleted'))!;
      return { layerId: layer.id, field: 'deleted', before: true, after: false, oldItem: '', newItem };
    });
}

/** Only a new layer can bring a correction with it. The request ID names the entry, as in a correction command. */
export function addedCorrection(
  before: LayerEditSnapshot,
  after: LayerEditSnapshot,
  added: readonly LayerChange[],
  writer: LayerWriter,
  requestId: unknown,
): { key: string; entry: CorrectionEntry } | undefined {
  const keys = ['schema', ...before.entries.keys(), ...after.entries.keys()];
  const changed = [...new Set(keys)].filter((key) => {
    const item = correctionItemKey(key);
    return before.items.get(item) !== after.items.get(item);
  });
  const key = changed[0];
  if (key === undefined) return undefined;
  const entry = after.entries.get(key);
  if (
    changed.length !== 1 ||
    !entry?.stack ||
    !added.some((change) => key === 'layer:' + change.layerId) ||
    entry.author !== writer.memberId ||
    entry.id !== requestId ||
    [...before.entries.values()].some((prior) => prior.id === entry.id)
  )
    throw new Error('Unsupported layer edit.');
  return { key, entry };
}
