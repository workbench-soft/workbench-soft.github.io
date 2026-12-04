import type * as Y from 'yjs';
import { createSharedLayerCommands } from './editor-layer-commands';
import { readDocumentV2 } from './document-v2-read';
import { validateProperties, validateLayer, type LayerProperties } from './layer-metadata';
import { documentV2Roots } from './document-v2-types';
import type { DocumentV2History } from './document-v2-history';
import type { SharedRole } from './editor-port';

export function createDocumentV2LayerCommands(options: {
  doc: Y.Doc;
  history: DocumentV2History;
  role: () => SharedRole;
  blocked: () => boolean;
  busy: () => boolean;
  changed: () => void;
}) {
  const read = () => readDocumentV2(options.doc).layers.filter((layer) => !layer.deleted);
  const entry = (id: string) => options.doc.getMap<Y.Map<unknown>>(documentV2Roots.layers).get(id)!;
  const metadata = {
    update(id: string, changes: Partial<LayerProperties>) {
      const current = read().find((layer) => layer.id === id)!;
      const next = validateProperties({ ...current, ...changes });
      const fields = (Object.keys(next) as (keyof LayerProperties)[]).filter((key) => current[key] !== next[key]);
      if (!fields.length) return false;
      options.history.transact(() => {
        for (const key of fields) entry(id).set(key, next[key]);
      });
      return true;
    },
    move(id: string, order: number) {
      const current = read().find((layer) => layer.id === id)!;
      const next = validateLayer({ ...current, order });
      if (next.order === current.order) return false;
      options.history.transact(() => entry(id).set('order', next.order));
      return true;
    },
  };
  return createSharedLayerCommands({ ...options, metadata, read });
}
