import type * as Y from 'yjs';
import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectSharedEditor } from './editor-connection';
import { documentV2AssetId } from './document-v2-asset';
import { sha256 } from './room-bytes';
import { v2Document, v2Layer, v2Member } from './document-v2-fixture';
import type { DocumentV2Capability } from './document-v2-editor-types';
import type {
  SharedCanvasDocument,
  SharedEditorCommands,
  SharedEditorLease,
  SharedEditorPort,
  SharedRole,
} from './editor-port';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { RasterPatch } from './shared-raster';

type Commit = { kind: string; layerKey: string; rasterizedText: boolean; patch: RasterPatch };
export function v2EditorFixture(
  options: {
    doc?: Y.Doc;
    role?: SharedRole;
    capability?: Partial<DocumentV2Capability>;
    connection?: Partial<SharedEditorConnectionOptions>;
  } = {},
) {
  const target = new EventTarget(),
    doc = options.doc ?? v2Document();
  const assets = new Map<string, Uint8Array>();
  let role = options.role ?? 'editor',
    revoked = false,
    revision: number | null = 1;
  let busy = false,
    active = v2Layer,
    before: SharedCanvasDocument | undefined;
  let view: SharedCanvasDocument | undefined, commands: SharedEditorCommands;
  let drafts = 0;
  const listeners = new Set<(commit: Commit) => void>();
  const stageAsset = vi.fn<DocumentV2Capability['stageAsset']>(async (input) => {
    const bytes = new Uint8Array(input.bytes);
    const digest = await documentV2AssetId(input, await sha256(bytes));
    assets.set(digest, bytes);
    return digest;
  });
  const readAsset = vi.fn<DocumentV2Capability['readAsset']>(async (digest) => {
    const bytes = assets.get(digest);
    if (!bytes) throw new Error('Immutable asset is unavailable.');
    return new Uint8Array(bytes);
  });
  const ensureAssets = vi.fn<DocumentV2Capability['ensureAssets']>(async (snapshot) => {
    for (const digest of snapshot.assets.keys())
      if (!assets.has(digest)) throw new Error('Immutable asset is unavailable.');
  });
  const preserveRejected = vi.fn<DocumentV2Capability['preserveRejected']>(async () => {});
  const capability: DocumentV2Capability = {
    memberId: () => v2Member,
    checkpoint: () => (revision === null ? null : { epoch: 1, revision }),
    trackDraft() {
      drafts++;
      let done = false;
      return () => {
        if (!done) {
          done = true;
          drafts--;
        }
      };
    },
    ensureAssets,
    readAsset,
    stageAsset,
    preserveRejected,
    ...options.capability,
  };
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
    exportProject = vi.fn(),
    errors = vi.fn();
  const attach = vi.fn<SharedEditorPort['attach']>((document, incoming) => {
    view = structuredClone(document);
    commands = incoming;
    return { apply, updateLayers, replaceDocument, cancelGesture, cancelRestrictedGesture, detach, refresh };
  });
  const connection = connectSharedEditor({
    target,
    doc,
    documentV2: capability,
    role: () => {
      if (revoked) throw new Error('Access revoked');
      return role;
    },
    readBase: () => {
      throw new Error('A v2 connection must not use the v1 base reader.');
    },
    onError: errors,
    ...options.connection,
  });
  const stops: (() => void)[] = [];
  return {
    target,
    doc,
    assets,
    capability,
    stageAsset,
    readAsset,
    ensureAssets,
    preserveRejected,
    apply,
    updateLayers,
    replaceDocument,
    cancelGesture,
    cancelRestrictedGesture,
    detach,
    refresh,
    attach,
    errors,
    connection,
    commands: () => commands,
    view: () => view!,
    drafts: () => drafts,
    revision: (value: number | null) => {
      revision = value;
    },
    role(value: SharedRole) {
      role = value;
      connection.refresh();
    },
    revoke() {
      revoked = true;
      connection.refresh();
    },
    activate: (id: string) => {
      active = id;
    },
    busy(value: boolean) {
      if (value) before = structuredClone(view);
      busy = value;
    },
    flush() {
      busy = false;
      before = undefined;
      commands.flush();
    },
    pixels: (id = v2Layer) => view!.layers.find((layer) => layer.id === id)!.pixels,
    mount() {
      stops.push(
        registerPaintPort(target, 'collaboration-editor', {
          documentV2: true,
          layerMetadata: true,
          busy: () => busy,
          attach,
          exportProject,
        } satisfies SharedEditorPort),
      );
      stops.push(
        registerPaintPort(target, 'raster-commits', {
          subscribe(listener: (commit: Commit) => void) {
            listeners.add(listener);
            return () => listeners.delete(listener);
          },
        }),
      );
      return connection.ready;
    },
    paint(start: number, rgba: number[], layerKey = v2Layer) {
      view!.layers.find((layer) => layer.id === layerKey)!.pixels.set(rgba, start * 4);
      for (const listener of listeners)
        listener({
          kind: 'brush',
          layerKey,
          rasterizedText: false,
          patch: { pixelCount: view!.width * view!.height, runs: [{ start, rgba: new Uint8Array(rgba) }] },
        });
    },
    async dispose() {
      try {
        await connection.dispose();
      } finally {
        for (const stop of stops.splice(0)) stop();
        doc.destroy();
      }
    },
  };
}
