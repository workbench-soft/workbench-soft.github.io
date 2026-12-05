import { vi } from 'vitest';
import type { SharedEditorCommands, SharedEditorPort, SharedProjection } from './editor-port';
import type { SharedLayer } from './layer-metadata';
import { inkId } from './editor-document-fixture';

export function editorSurfaceFixture(layerMetadata: boolean) {
  const pixels = new Map<string, Uint8ClampedArray>();
  let commands: SharedEditorCommands;
  let busy = false;
  let width = 4;
  let layers: readonly SharedLayer[] = [];
  let activeKey = inkId;
  const apply = vi.fn((updates: readonly SharedProjection[]) => {
    for (const { layerId, region, pixels: update } of updates) {
      const current = pixels.get(layerId)!;
      for (let row = 0; row < region.h; row++)
        current.set(
          update.subarray(row * region.w * 4, (row + 1) * region.w * 4),
          ((region.y + row) * width + region.x) * 4,
        );
    }
  });
  const detach = vi.fn();
  const refresh = vi.fn();
  const exportProject = vi.fn();
  const updateLayers = vi.fn((next: readonly SharedLayer[]) => {
    layers = next;
  });
  const cancelRestrictedGesture = vi.fn((next: readonly SharedLayer[]) => {
    const active = next.find((layer) => layer.id === activeKey);
    if (busy && active && (!active.visible || active.locked)) {
      busy = false;
      commands.flush();
    }
  });
  const attach = vi.fn<SharedEditorPort['attach']>((snapshot, incoming) => {
    width = snapshot.width;
    commands = incoming;
    layers = snapshot.layers.map(({ pixels: _pixels, ...layer }) => layer);
    activeKey = layers.at(-1)!.id;
    for (const layer of snapshot.layers) pixels.set(layer.id, new Uint8ClampedArray(layer.pixels));
    return { apply, detach, refresh, ...(layerMetadata ? { updateLayers, cancelRestrictedGesture } : {}) };
  });
  return {
    pixels,
    apply,
    detach,
    refresh,
    exportProject,
    updateLayers,
    cancelRestrictedGesture,
    attach,
    layers: () => layers,
    activate: (key: string) => {
      activeKey = key;
    },
    commands: () => commands,
    busy: (value: boolean) => {
      busy = value;
    },
    isBusy: () => busy,
  };
}
