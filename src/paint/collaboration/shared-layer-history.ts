import * as Y from 'yjs';

const fields = new Set(['name', 'visible', 'locked', 'opacity', 'blend', 'order']);
export type LayerInverse = {
  id: string;
  entry: Y.Map<unknown>;
  key: string;
  value: unknown;
  expected: object;
  restored: object;
};

// Required map fields must never be deleted by undo. A guarded compensating edit
// restores only a field whose current visible revision still belongs to this
// local change. Peer overwrites invalidate that guard, even for equal values.
export function createSharedLayerHistory(doc: Y.Doc, origin: symbol, replayOrigin: symbol) {
  const layers = doc.getMap<Y.Map<unknown>>('paint:layers:v1');
  const revisions = new WeakMap<Y.Map<unknown>, Map<string, object>>();
  const revisionMap = (entry: Y.Map<unknown>) => {
    let values = revisions.get(entry);
    if (!values) revisions.set(entry, (values = new Map()));
    return values;
  };
  return {
    capture(transaction: Y.Transaction) {
      const inverse: LayerInverse[] = [];
      if (transaction.origin === replayOrigin) return inverse;
      const events = Array.from(transaction.changedParentTypes).find(([type]) => Object.is(type, layers))?.[1] ?? [];
      for (const event of events) {
        if (!(event instanceof Y.YMapEvent) || event.target === layers) continue;
        const entry = event.target as Y.Map<unknown>;
        const id = Array.from(layers.entries()).find(([, value]) => value === entry)?.[0];
        if (!id) continue;
        const values = revisionMap(entry);
        for (const [key, change] of event.changes.keys) {
          if (!fields.has(key)) continue;
          const restored = values.get(key) ?? {};
          const expected = {};
          values.set(key, expected);
          if (transaction.origin === origin && change.action === 'update')
            inverse.push({ id, entry, key, value: change.oldValue, expected, restored });
        }
      }
      return inverse;
    },
    replay(inverse: readonly LayerInverse[]) {
      const reverse: LayerInverse[] = [];
      doc.transact(() => {
        for (const change of inverse) {
          const { id, entry, key, expected, restored } = change;
          const values = revisionMap(entry);
          if (layers.get(id) !== entry || !entry.has(key) || values.get(key) !== expected) continue;
          reverse.push({ id, entry, key, value: entry.get(key), expected: restored, restored: expected });
          entry.set(key, change.value);
          values.set(key, restored);
        }
      }, replayOrigin);
      return reverse;
    },
  };
}
