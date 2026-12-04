// Browser-test transport only. Nothing here is imported by the published editor.
import * as Y from 'yjs';
import { connectSharedEditor } from '../src/paint/collaboration/editor-connection.ts';
import { createSharedMetadata } from '../src/paint/collaboration/shared-metadata.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';
import { awaitPaintPort } from '../public/paint/modules/paint-port-registry.js';

const layerId = 'a'.repeat(32);
let doc;
let connection;
let role = 'editor';
const errors = [];

function attach() {
  connection = connectSharedEditor({
    target: document,
    doc,
    role: () => role,
    readBase: (_id, region) => new Uint8ClampedArray(region.w * region.h * 4).fill(255),
    onError: (error) => errors.push(String(error?.message ?? error)),
    status: { projectName: 'Browser integration room' },
  });
  return connection.ready;
}

window.paintCollaboration = {
  async initialize(encoded, initialRole = 'editor') {
    doc = new Y.Doc();
    role = initialRole;
    if (encoded) Y.applyUpdate(doc, new Uint8Array(encoded), 'test-authority');
    else {
      const metadata = createSharedMetadata(doc);
      metadata.initialize({ version: 1, width: 960, height: 600 });
      metadata.add({
        id: layerId,
        name: 'Shared ink',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        asset: null,
        order: 0,
      });
    }
    return attach();
  },
  attach,
  exportEncoded: () => Array.from(Y.encodeStateAsUpdate(doc)),
  applyEncoded: (bytes) => Y.applyUpdate(doc, new Uint8Array(bytes), 'test-authority'),
  setRole(next) {
    role = next;
    connection.refresh();
  },
  conflict: () => createSharedMetadata(doc).update(layerId, { name: 'Peer changed layer metadata' }),
  snapshot: () => connection.getSnapshot(),
  status: () => getEditorStatus(document).getSnapshot(),
  detach: () => connection.dispose(),
  errors: () => [...errors],
  async invoke(name, path, args = []) {
    return new Promise((resolve, reject) => {
      awaitPaintPort(document, name, (port) => {
        try {
          const parts = path.split('.');
          const method = parts.reduce((value, part) => value[part], port);
          Promise.resolve(method(...args)).then(resolve, reject);
        } catch (error) {
          reject(error);
        }
      });
    });
  },
};
