import type { SharedLayerCommands, SharedRole } from './editor-port';
import type { DocumentV2Layer } from './document-v2-types';
import type { RoomV3Session } from './room-v3-session';
import { canEditLayerField, type LayerFieldEdit } from './document-v3-layer-transition';
import { createSharedLayerCommands } from './editor-layer-commands';
import { validateLayer, type LayerProperties } from './layer-metadata';

// Same port and order rules as V2. Each command becomes one durable layer edit
// against the revision that the editor shows.
export function createV3LayerEditorCommands(options: {
  session: () => RoomV3Session;
  role: () => SharedRole;
  epoch: number;
  busy: () => boolean;
  failed: (error: unknown) => void;
  layers: () => readonly DocumentV2Layer[];
}): SharedLayerCommands {
  const read = () => options.layers().filter((layer) => !layer.deleted);
  const find = (id: string) => read().find((layer) => layer.id === id)!;
  let batch: LayerFieldEdit[] | undefined;
  function submit(fields: readonly LayerFieldEdit[]) {
    if (fields.some(({ layerId, field }) => !canEditLayerField(find(layerId), field)))
      throw new Error('Unlock the layer before changing it.');
    const session = options.session();
    const { revision } = session.status();
    if (revision === null) throw new Error('Shared editing is paused. Export your work or leave and rejoin.');
    void session.layers({ epoch: options.epoch, revision, fields }).catch(options.failed);
  }
  return createSharedLayerCommands({
    role: options.role,
    read,
    changed: () => {},
    blocked: () => {
      const { phase, rejected } = options.session().status();
      return phase !== 'ready' || rejected;
    },
    busy: () => {
      const { busy, pending } = options.session().status();
      return busy || pending || options.busy();
    },
    metadata: {
      update(id: string, changes: Partial<LayerProperties>) {
        const current = find(id);
        const next = validateLayer({ ...current, ...changes });
        const names = (Object.keys(changes) as (keyof LayerProperties)[]).filter((key) => current[key] !== next[key]);
        if (names.length) submit(names.map((field) => ({ layerId: id, field, value: next[field] })));
        return names.length > 0;
      },
      move(id: string, order: number) {
        const { order: value } = validateLayer({ ...find(id), order });
        batch?.push({ layerId: id, field: 'order', value });
        return true;
      },
    },
    history: {
      transact(change: () => void) {
        const fields: LayerFieldEdit[] = [];
        batch = fields;
        try {
          change();
        } finally {
          batch = undefined;
        }
        submit(fields);
      },
    },
  });
}
