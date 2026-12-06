import type * as Y from 'yjs';
import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectSharedEditor } from './editor-connection';
import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort, SharedRole } from './editor-port';
import { editorCommitFixture } from './editor-commit-fixture';
import { editorSurfaceFixture } from './editor-surface-fixture';
import { inkId } from './editor-document-fixture';
export { inkId, sharedFixtureDocument, peerDocument, exchange } from './editor-document-fixture';

export function editorFixture(doc: Y.Doc, options: Partial<SharedEditorConnectionOptions> = {}, layerMetadata = false) {
  const target = new EventTarget();
  const surface = editorSurfaceFixture(layerMetadata);
  const commits = editorCommitFixture(target);
  let role: SharedRole = 'editor';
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
      busy: surface.isBusy,
      attach: surface.attach,
      exportProject: surface.exportProject,
      ...(layerMetadata ? { layerMetadata: true as const } : {}),
      ...(prepare ? { prepare } : {}),
    } satisfies SharedEditorPort);
  const mountCommits = commits.mount;
  return {
    target,
    doc,
    connection,
    ...surface,
    errors,
    mountEditor,
    mountCommits,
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
      surface.pixels.get(layerKey)?.set(rgba, start * 4);
      commits.publish({
        kind,
        layerKey,
        rasterizedText: false,
        patch: { pixelCount: 8, runs: [{ start, rgba: new Uint8Array(rgba) }] },
      });
    },
    dispose: () => {
      connection.dispose();
      doc.destroy();
    },
  };
}
