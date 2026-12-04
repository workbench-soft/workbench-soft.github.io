import * as Y from 'yjs';
import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectSharedEditor } from './editor-connection';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorCommands, SharedEditorPort, SharedProjection, SharedRole } from './editor-port';
import type { RasterPatch } from './shared-raster';
import { createSharedMetadata } from './shared-metadata';
import type { SharedLayer } from './layer-metadata';

export const inkId = '0123456789abcdef0123456789abcdef';
type Commit = { kind: string; layerKey: string; rasterizedText: boolean; patch: RasterPatch };

export function sharedFixtureDocument() {
  const doc = new Y.Doc();
  const metadata = createSharedMetadata(doc);
  metadata.initialize({ version: 1, width: 4, height: 2 });
  metadata.add({
    id: inkId,
    name: 'Ink',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 0,
  });
  return doc;
}

export function editorFixture(doc: Y.Doc, options: Partial<SharedEditorConnectionOptions> = {}, layerMetadata = false) {
  const target = new EventTarget();
  const listeners = new Set<(commit: Commit) => void>();
  const pixels = new Map<string, Uint8ClampedArray>();
  let commands: SharedEditorCommands;
  let busy = false;
  let role: SharedRole = 'editor';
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
  const errors = vi.fn();
  const connection = connectSharedEditor({
    target,
    doc,
    role: () => role,
    readBase: (_id, region) => new Uint8ClampedArray(region.w * region.h * 4),
    onError: errors,
    ...options,
  });
  const mountEditor = (prepare?: () => Promise<void>) =>
    registerPaintPort(target, 'collaboration-editor', {
      busy: () => busy,
      attach,
      exportProject,
      ...(layerMetadata ? { layerMetadata: true as const } : {}),
      ...(prepare ? { prepare } : {}),
    } satisfies SharedEditorPort);
  const mountCommits = () =>
    registerPaintPort(target, 'raster-commits', {
      subscribe(listener: (commit: Commit) => void) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    });
  return {
    target,
    doc,
    connection,
    pixels,
    apply,
    detach,
    refresh,
    attach,
    errors,
    exportProject,
    updateLayers,
    cancelRestrictedGesture,
    layers: () => layers,
    activate: (key: string) => {
      activeKey = key;
    },
    mountEditor,
    mountCommits,
    commands: () => commands,
    busy: (value: boolean) => {
      busy = value;
    },
    role: (value: SharedRole) => {
      role = value;
      connection.refresh();
    },
    mount: () => {
      mountEditor();
      mountCommits();
      return connection.ready;
    },
    commit(start: number, rgba: number[], kind = 'brush', layerKey = inkId) {
      pixels.get(layerKey)?.set(rgba, start * 4);
      const commit = {
        kind,
        layerKey,
        rasterizedText: false,
        patch: { pixelCount: 8, runs: [{ start, rgba: new Uint8Array(rgba) }] },
      };
      for (const listener of listeners) listener(commit);
    },
    dispose: () => {
      connection.dispose();
      doc.destroy();
    },
  };
}

export function peerDocument(doc: Y.Doc) {
  const peer = new Y.Doc();
  Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
  return peer;
}

export function exchange(a: Y.Doc, b: Y.Doc) {
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
}
