// Browser-test transport only. Nothing here is imported by the published editor.
import * as Y from 'yjs';
import { connectSharedEditor } from '../src/paint/collaboration/editor-connection.ts';
import { decodeRoomBytes, encodeRoomBytes } from '../src/paint/collaboration/room-bytes.ts';
import { createSharedMetadata } from '../src/paint/collaboration/shared-metadata.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';
import { awaitPaintPort } from '../public/paint/modules/paint-port-registry.js';
import { createBrowserPresence } from './paint-browser-collaboration-presence-fixture.mjs';
import { createPresenceDocument } from './paint-browser-collaboration-presence-document.mjs';

const layerId = 'a'.repeat(32);
const decodeFixtureState = (state) => decodeRoomBytes(state, state.length);
let doc;
let connection;
let documentV2;
let role = 'editor';
const errors = [];
const presence = createBrowserPresence(document);

function attach() {
  connection = connectSharedEditor({
    target: document,
    doc,
    role: () => role,
    documentV2,
    readBase: (id, region) => new Uint8ClampedArray(region.w * region.h * 4).fill(id === layerId ? 255 : 0),
    onError: (error) => errors.push(String(error?.message ?? error)),
    status: { projectName: 'Browser integration room' },
  });
  return connection.ready;
}

window.paintCollaboration = {
  async initialize(encoded, initialRole = 'editor', layerCount = 1) {
    doc = new Y.Doc();
    documentV2 = undefined;
    role = initialRole;
    if (encoded) Y.applyUpdate(doc, decodeFixtureState(encoded), 'test-authority');
    else {
      const metadata = createSharedMetadata(doc);
      metadata.initialize({ version: 1, width: 960, height: 600 });
      if (![1, 2, 3].includes(layerCount)) throw new Error('Unsupported browser fixture layer count.');
      for (let index = 0; index < layerCount; index++)
        metadata.add({
          id: ['a', 'b', 'c'][index].repeat(32),
          name: ['Shared ink', 'Shared middle', 'Shared top'][index],
          visible: true,
          locked: false,
          opacity: 1,
          blend: 'source-over',
          asset: null,
          order: index,
        });
    }
    return attach();
  },
  initializePresence(encoded) {
    ({ doc, documentV2 } = createPresenceDocument(encoded ? decodeFixtureState(encoded) : undefined));
    role = 'editor';
    return attach();
  },
  attach,
  // A compact string avoids serializing each byte as an individual Playwright value.
  exportEncoded: () => encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
  applyEncoded: (encoded) => Y.applyUpdate(doc, decodeFixtureState(encoded), 'test-authority'),
  setRole(next) {
    role = next;
    connection.refresh();
  },
  conflict: () => doc.getMap('paint:layers:v1').get(layerId).set('asset', 'f'.repeat(64)),
  layers: () => createSharedMetadata(doc).snapshot().layers,
  rasterCount: () => doc.getArray('paint:raster:v1').length,
  snapshot: () => connection.getSnapshot(),
  status: () => getEditorStatus(document).getSnapshot(),
  detach: () => {
    presence.dispose();
    return connection.dispose();
  },
  presence,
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
