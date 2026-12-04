import type * as Y from 'yjs';
import { documentV2Roots } from '../../../src/paint/collaboration/document-v2-types';
import { exactKeys, object, fail } from './errors';
export const itemIdentity = (item: { id: { client: number; clock: number } } | null | undefined) =>
  item ? `${item.id.client}:${item.id.clock}` : '';
export function checkGuards(doc: Y.Doc, value: unknown) {
  if (value === undefined) return;
  if (!Array.isArray(value) || !value.length || value.length > 128) fail(400, 'invalid-guards');
  const seen = new Set<string>();
  const layers = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
  for (const raw of value) {
    const guard = object(raw),
      item = object(guard.item);
    exactKeys(guard, ['layerId', 'field', 'item']);
    exactKeys(item, ['client', 'clock']);
    const key = `${guard.layerId}:${guard.field}`;
    if (
      typeof guard.layerId !== 'string' ||
      typeof guard.field !== 'string' ||
      !['name', 'visible', 'locked', 'opacity', 'blend', 'order', 'deleted'].includes(guard.field) ||
      !Number.isSafeInteger(item.client) ||
      (item.client as number) < 0 ||
      (item.client as number) > 0xffffffff ||
      !Number.isSafeInteger(item.clock) ||
      (item.clock as number) < 0 ||
      seen.has(key)
    )
      fail(400, 'invalid-guards');
    seen.add(key);
    if (itemIdentity(layers.get(guard.layerId)?._map.get(guard.field)) !== `${item.client}:${item.clock}`)
      fail(409, 'history-conflict');
  }
}
