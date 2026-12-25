import type * as Y from 'yjs';
import { documentV2Roots as roots } from '../../../src/paint/collaboration/document-v2-types';
import { itemIdentity } from './guards-v2';
import { orderedItems } from './operation-v2';
import { fail } from './errors';

function sameFields(a: Y.Map<unknown>, b: Y.Map<unknown>) {
  const keys = new Set([...a.keys(), ...b.keys()]);
  return [...keys].every((key) => itemIdentity(a._map.get(key)) === itemIdentity(b._map.get(key)));
}

export function requireSameMetadata(before: Y.Doc, after: Y.Doc, reason: string) {
  if (!sameFields(before.getMap(roots.metadata), after.getMap(roots.metadata))) fail(409, reason);
}

export function requireUnchangedRasterStructure(before: Y.Doc, after: Y.Doc, reason: string) {
  const a = before.getMap<Y.Map<unknown>>(roots.layers);
  const b = after.getMap<Y.Map<unknown>>(roots.layers);
  requireSameMetadata(before, after, reason);
  if (a.size !== b.size) fail(409, reason);
  for (const [key, fields] of a) {
    const other = b.get(key);
    if (!other || itemIdentity(fields._item) !== itemIdentity(other._item) || !sameFields(fields, other))
      fail(409, reason);
  }
}

export function requireUnchangedRaster(before: Y.Doc, after: Y.Doc) {
  requireUnchangedRasterStructure(before, after, 'mixed-correction-edit');
  const oldOps = orderedItems(before.getArray(roots.raster));
  const newOps = orderedItems(after.getArray(roots.raster));
  if (oldOps.size !== newOps.size || [...oldOps].some(([id, op]) => newOps.get(id)?.identity !== op.identity))
    fail(409, 'mixed-correction-edit');
}
