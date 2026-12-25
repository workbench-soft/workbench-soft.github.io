import type * as Y from 'yjs';
import { admitV3LayerEdit } from '../../../src/paint/collaboration/document-v3-layer-transition';
import { readLayerItems } from '../../../src/paint/collaboration/document-v3-layer-items';
import { documentV2Roots as roots } from '../../../src/paint/collaboration/document-v2-types';
import { requireSameMetadata } from './correction-raster-identity';
import type { MemberRecord } from './record';
import type { V3Schema } from './schema-v3';
import { orderedItems } from './operation-v2';
import { fail } from './errors';

export const layerItems = (doc: Y.Doc) => readLayerItems(doc.getMap<Y.Map<unknown>>(roots.layers));

export function changesLayers(before: Y.Doc, candidate: Y.Doc) {
  const previous = layerItems(before);
  const next = layerItems(candidate);
  return previous.size !== next.size || [...next].some(([key, item]) => previous.get(key) !== item);
}

export function requireV3LayerEdit(
  before: Y.Doc,
  candidate: Y.Doc,
  previous: V3Schema,
  next: V3Schema,
  member: MemberRecord,
  revision: number,
  expectedRevision: unknown,
) {
  requireSameMetadata(before, candidate, 'mixed-layer-edit');
  const prior = orderedItems(before.getArray(roots.raster));
  const incoming = orderedItems(candidate.getArray(roots.raster));
  if (prior.size !== incoming.size || [...prior].some(([id, op]) => incoming.get(id)?.identity !== op.identity))
    fail(409, 'mixed-layer-edit');
  try {
    admitV3LayerEdit(
      { raster: previous.raster, items: layerItems(before) },
      { raster: next.raster, items: layerItems(candidate) },
      { memberId: member.id, role: member.role, revision },
      expectedRevision,
    );
  } catch (error) {
    if (error instanceof Error && ['Layer writer denied.', 'Layer target locked.'].includes(error.message))
      fail(403, 'layer-target-denied');
    fail(409, 'layer-conflict');
  }
}
