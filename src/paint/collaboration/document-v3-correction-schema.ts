import { correctionFields } from '../engine/color-correction-schema';
import { validateLayerId } from './layer-metadata';
import { v2Uuid } from './document-v2-object';
import { admitSharedCorrectionDocument, type SharedCorrectionBase } from './shared-correction-document';
import { validateSharedCorrectionStack, type SharedCorrectionStack } from './shared-correction-stack';

export const documentV3CorrectionRoot = 'paint:corrections:v3';
export type CorrectionEntry = { id: string; author: string; stack: SharedCorrectionStack | null };
export type CorrectionTarget = { kind: 'composition' } | { kind: 'layer'; layerId: string };

export function correctionTargetKey(target: CorrectionTarget) {
  return target.kind === 'composition' ? 'composition' : 'layer:' + validateLayerId(target.layerId);
}
export function correctionKeyTarget(key: string): CorrectionTarget {
  if (key === 'composition') return { kind: 'composition' };
  if (key.startsWith('layer:')) return { kind: 'layer', layerId: validateLayerId(key.slice(6)) };
  throw new TypeError('Invalid shared correction key.');
}

type CorrectionRoot = Iterable<[string, unknown]> & {
  readonly size: number;
  readonly _start: unknown;
  get(key: string): unknown;
};

// The caller owns its Yjs instance and strict raster admission.
export function admitDocumentV3Corrections<Raster extends SharedCorrectionBase>(raster: Raster, root: CorrectionRoot) {
  if (root._start || root.get('schema') !== 1 || root.size > raster.layers.length + 2)
    throw new TypeError('Malformed version-three correction root.');
  const known = new Set(raster.layers.map((layer) => layer.id));
  const ids = new Set<string>();
  const entries = new Map<string, CorrectionEntry>();
  const layers: { layerId: string; stack: SharedCorrectionStack }[] = [];
  let composition: SharedCorrectionStack | null = null;
  for (const [key, value] of root) {
    if (key === 'schema') continue;
    const target = correctionKeyTarget(key);
    if (
      !correctionFields(value, ['id', 'author', 'stack']) ||
      !v2Uuid(value.id) ||
      !v2Uuid(value.author) ||
      ids.has(value.id) ||
      (target.kind === 'layer' && !known.has(target.layerId))
    )
      throw new TypeError('Invalid correction entry identity or target.');
    ids.add(value.id);
    const stack = value.stack === null ? null : validateSharedCorrectionStack(value.stack, raster.header, target.kind);
    entries.set(key, { id: value.id, author: value.author, stack });
    if (target.kind === 'composition') composition = stack;
    else if (stack) layers.push({ layerId: target.layerId, stack });
  }
  const admitted = admitSharedCorrectionDocument(raster, { version: 1, composition, layers });
  return { version: 3 as const, raster, correction: admitted.document, assets: admitted.assets, entries };
}
