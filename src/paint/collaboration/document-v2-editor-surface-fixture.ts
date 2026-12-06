import { vi } from 'vitest';
import { v2Layer } from './document-v2-fixture';
import type { SharedCanvasDocument, SharedEditorCommands, SharedEditorLease, SharedEditorPort } from './editor-port';

export function v2EditorSurfaceFixture() {
  let busy = false,
    active = v2Layer,
    before: SharedCanvasDocument | undefined;
  let view: SharedCanvasDocument | undefined, commands: SharedEditorCommands;
  const apply = vi.fn<SharedEditorLease['apply']>((updates) => {
    for (const update of updates) {
      const pixels = view!.layers.find((layer) => layer.id === update.layerId)!.pixels;
      for (let row = 0; row < update.region.h; row++)
        pixels.set(
          update.pixels.subarray(row * update.region.w * 4, (row + 1) * update.region.w * 4),
          ((update.region.y + row) * view!.width + update.region.x) * 4,
        );
    }
  });
  const updateLayers = vi.fn<NonNullable<SharedEditorLease['updateLayers']>>((layers) => {
    const existing = new Map(view!.layers.map((layer) => [layer.id, layer]));
    view = { ...view!, layers: layers.map((layer) => ({ ...existing.get(layer.id)!, ...layer })) };
  });
  const replaceDocument = vi.fn<NonNullable<SharedEditorLease['replaceDocument']>>((document) => {
    view = structuredClone(document);
    if (!view.layers.some((layer) => layer.id === active)) active = view.layers.at(-1)!.id;
  });
  const cancelGesture = vi.fn(() => {
    if (busy && before) view = structuredClone(before);
    busy = false;
    before = undefined;
    commands?.flush();
  });
  const cancelRestrictedGesture = vi.fn<NonNullable<SharedEditorLease['cancelRestrictedGesture']>>((layers) => {
    const layer = layers.find((value) => value.id === active);
    if (busy && (!layer || !layer.visible || layer.locked)) cancelGesture();
  });
  const detach = vi.fn(),
    refresh = vi.fn(),
    exportProject = vi.fn();
  const attach = vi.fn<SharedEditorPort['attach']>((document, incoming) => {
    view = structuredClone(document);
    commands = incoming;
    return { apply, updateLayers, replaceDocument, cancelGesture, cancelRestrictedGesture, detach, refresh };
  });
  return {
    apply,
    updateLayers,
    replaceDocument,
    cancelGesture,
    cancelRestrictedGesture,
    detach,
    refresh,
    exportProject,
    attach,
    commands: () => commands,
    view: () => view!,
    activate: (id: string) => {
      active = id;
    },
    busy(value: boolean) {
      if (value) before = structuredClone(view);
      busy = value;
    },
    isBusy: () => busy,
    flush() {
      busy = false;
      before = undefined;
      commands.flush();
    },
    pixels: (id = v2Layer) => view!.layers.find((layer) => layer.id === id)!.pixels,
  };
}
