import type * as Y from 'yjs';
import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { connectSharedEditor } from './editor-connection';
import { v2Document, v2Layer } from './document-v2-fixture';
import { v2EditorAssetsFixture } from './document-v2-editor-assets-fixture';
import { v2EditorSurfaceFixture } from './document-v2-editor-surface-fixture';
import { editorCommitFixture } from './editor-commit-fixture';
import type { DocumentV2Capability } from './document-v2-editor-types';
import type { SharedEditorPort, SharedRole } from './editor-port';
import type { SharedEditorConnectionOptions } from './editor-connection-types';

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
  const assets = v2EditorAssetsFixture(options.capability),
    surface = v2EditorSurfaceFixture();
  const commits = editorCommitFixture(target),
    errors = vi.fn();
  let role = options.role ?? 'editor',
    revoked = false;
  const connection = connectSharedEditor({
    target,
    doc,
    documentV2: assets.capability,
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
    ...assets,
    ...surface,
    errors,
    connection,
    role(value: SharedRole) {
      role = value;
      connection.refresh();
    },
    revoke() {
      revoked = true;
      connection.refresh();
    },
    mount() {
      stops.push(
        registerPaintPort(target, 'collaboration-editor', {
          documentV2: true,
          layerMetadata: true,
          busy: surface.isBusy,
          attach: surface.attach,
          exportProject: surface.exportProject,
        } satisfies SharedEditorPort),
      );
      stops.push(commits.mount());
      return connection.ready;
    },
    paint(start: number, rgba: number[], layerKey = v2Layer) {
      surface.pixels(layerKey).set(rgba, start * 4);
      commits.publish({
        kind: 'brush',
        layerKey,
        rasterizedText: false,
        patch: {
          pixelCount: surface.view().width * surface.view().height,
          runs: [{ start, rgba: new Uint8Array(rgba) }],
        },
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
