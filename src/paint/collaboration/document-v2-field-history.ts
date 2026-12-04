import * as Y from 'yjs';
import { documentV2Roots, type DocumentV2Guard, type DocumentV2Operation } from './document-v2-types';

const fields = new Set<DocumentV2Guard['field']>(['name', 'visible', 'locked', 'opacity', 'blend', 'order', 'deleted']);
export type DocumentV2Inverse = {
  id: string;
  entry: Y.Map<unknown>;
  key: DocumentV2Guard['field'];
  value: unknown;
  expected: object;
  restored: object;
  contribution?: object;
};

export function createDocumentV2FieldHistory(doc: Y.Doc, local: symbol, replay: (origin: unknown) => boolean) {
  const layers = doc.getMap<Y.Map<unknown>>(documentV2Roots.layers);
  const raster = doc.getArray<DocumentV2Operation>(documentV2Roots.raster);
  const revisions = new WeakMap<Y.Map<unknown>, Map<string, object>>();
  const contributions = new WeakMap<Y.Map<unknown>, object>();
  let previous = raster.toArray();
  const revisionMap = (entry: Y.Map<unknown>) => {
    let value = revisions.get(entry);
    if (!value) revisions.set(entry, (value = new Map()));
    return value;
  };
  const contributed = (id: string) => {
    const entry = layers.get(id);
    if (entry) contributions.set(entry, {});
  };
  const matches = (change: DocumentV2Inverse) =>
    layers.get(change.id) === change.entry &&
    change.entry.has(change.key) &&
    revisionMap(change.entry).get(change.key) === change.expected &&
    (!change.contribution || contributions.get(change.entry) === change.contribution);
  return {
    capture(transaction: Y.Transaction) {
      const operations = raster.toArray();
      if (transaction.origin !== local && !replay(transaction.origin)) {
        const before = new Map(previous.map((operation) => [operation.id, operation]));
        const after = new Map(operations.map((operation) => [operation.id, operation]));
        for (const operation of previous) if (!after.has(operation.id)) contributed(operation.layerId);
        for (const operation of operations) if (!before.has(operation.id)) contributed(operation.layerId);
      }
      previous = operations;
      const inverse: DocumentV2Inverse[] = [];
      if (replay(transaction.origin)) return inverse;
      const events = [...transaction.changedParentTypes].find(([type]) => Object.is(type, layers))?.[1] ?? [];
      for (const event of events) {
        if (!(event instanceof Y.YMapEvent) || event.target === layers) continue;
        const entry = event.target as Y.Map<unknown>;
        const id = [...layers].find(([, current]) => current === entry)?.[0];
        if (!id) continue;
        if (transaction.origin !== local) contributed(id);
        const values = revisionMap(entry);
        for (const [key, change] of event.changes.keys) {
          if (!fields.has(key as DocumentV2Guard['field'])) continue;
          const restored = values.get(key) ?? {},
            expected = {};
          values.set(key, expected);
          if (transaction.origin === local && change.action === 'update')
            inverse.push({
              id,
              entry,
              key: key as DocumentV2Guard['field'],
              value: change.oldValue,
              expected,
              restored,
            });
        }
      }
      if (transaction.origin === local)
        for (const event of events) {
          if (!(event instanceof Y.YMapEvent) || event.target !== layers) continue;
          for (const [id, change] of event.changes.keys) {
            if (change.action !== 'add') continue;
            const entry = layers.get(id)!;
            const values = revisionMap(entry),
              expected = values.get('deleted') ?? {},
              contribution = {};
            values.set('deleted', expected);
            contributions.set(entry, contribution);
            inverse.push({ id, entry, key: 'deleted', value: true, expected, restored: {}, contribution });
          }
        }
      return inverse;
    },
    applicable: (inverse: readonly DocumentV2Inverse[]) => inverse.filter(matches),
    guards(inverse: readonly DocumentV2Inverse[]): DocumentV2Guard[] {
      return inverse.filter(matches).map(({ id, entry, key }) => {
        const item = entry._map.get(key);
        if (!item || item.deleted) throw new TypeError('Shared field revision is unavailable.');
        return { layerId: id, field: key, item: { client: item.id.client, clock: item.id.clock } };
      });
    },
    replay(inverse: readonly DocumentV2Inverse[]) {
      const reverse: DocumentV2Inverse[] = [];
      for (const change of inverse) {
        if (!matches(change)) continue;
        const { id, entry, key, expected, restored, contribution } = change;
        reverse.push({ id, entry, key, value: entry.get(key), expected: restored, restored: expected, contribution });
        entry.set(key, change.value);
        revisionMap(entry).set(key, restored);
      }
      return reverse;
    },
  };
}
