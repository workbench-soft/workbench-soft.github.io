import type * as Y from 'yjs';
import { admitV3LayerEdit } from '../../../src/paint/collaboration/document-v3-layer-transition';
import { readDocumentItems } from '../../../src/paint/collaboration/document-v3-layer-items';
import { documentV3CorrectionRoot } from '../../../src/paint/collaboration/document-v3-correction-schema';
import { documentV2Roots as roots } from '../../../src/paint/collaboration/document-v2-types';
import { requireSameMetadata } from './correction-raster-identity';
import type { MemberRecord } from './record';
import type { V3Schema } from './schema-v3';
import { orderedItems } from './operation-v2';
import { fail } from './errors';

const documentItems = (doc: Y.Doc) =>
  readDocumentItems(doc.getMap<Y.Map<unknown>>(roots.layers), doc.getMap(documentV3CorrectionRoot));

export function changesLayers(before: Y.Doc, candidate: Y.Doc) {
  // Yjs can order the same map differently in two copies, so compare by key.
  const previous = documentItems(before);
  const next = documentItems(candidate);
  const changed = (key: string) => !key.startsWith('correction/') && previous.get(key) !== next.get(key);
  return [...previous.keys(), ...next.keys()].some(changed);
}

export const appendsResult = (before: V3Schema, next: V3Schema) =>
  next.raster.operations.length > before.raster.operations.length && next.raster.operations.at(-1)!.kind === 'result';

export function requireV3LayerEdit(
  before: Y.Doc,
  candidate: Y.Doc,
  previous: V3Schema,
  next: V3Schema,
  member: MemberRecord,
  revision: number,
  body: Record<string, unknown>,
) {
  requireSameMetadata(before, candidate, 'mixed-layer-edit');
  const prior = orderedItems(before.getArray(roots.raster));
  const incoming = orderedItems(candidate.getArray(roots.raster));
  if ([...prior].some(([id, op]) => incoming.get(id)?.identity !== op.identity)) fail(409, 'mixed-layer-edit');
  try {
    return admitV3LayerEdit(
      { ...previous, items: documentItems(before) },
      { ...next, items: documentItems(candidate) },
      { memberId: member.id, role: member.role, revision },
      body.expectedRevision,
      body.id,
    ).correction;
  } catch (error) {
    if (error instanceof Error && ['Layer writer denied.', 'Layer target locked.'].includes(error.message))
      fail(403, 'layer-target-denied');
    return fail(409, 'layer-conflict');
  }
}
