// Integration-test configuration only: the shipped editor never offers an endpoint selector.
import { installSharedRooms, uninstallSharedRooms } from '../src/paint/collaboration/install-shared-rooms.ts';
import { createSharedRoomCoordinator } from '../src/paint/collaboration/room-coordinator.ts';
import { createRoomApi } from '../src/paint/collaboration/room-api.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';
import { openRoomStorage } from '../src/paint/collaboration/room-storage.ts';
import { getSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { getPresenceParticipants } from '../src/paint/collaboration/presence-participants.ts';
import { awaitPaintPort } from '../public/paint/modules/paint-port-registry.js';
import * as Y from 'yjs';
import { readRoomDocument } from '../src/paint/collaboration/room-load-version.ts';
import { decodeRoomBytes, sha256 } from '../src/paint/collaboration/room-bytes.ts';
import { limits } from '../apps/paint/src/protocol.ts';

async function withRecord(action) {
  const storage = await openRoomStorage();
  try {
    const records = await storage.list();
    const record = records.find((value) => value.active) ?? records[0];
    if (!record) throw new Error('No shared test record is available.');
    return await action(record, storage);
  } finally {
    storage.close();
  }
}
function describeDocument(bytes, record) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, bytes);
    const snapshot = readRoomDocument(doc, record);
    return {
      documentVersion: record.documentVersion ?? 1,
      epoch: record.epoch,
      revision: record.revision,
      header: snapshot.header,
      layers: snapshot.layers,
      operations: 'operations' in snapshot ? snapshot.operations : [],
      assets: snapshot.assets instanceof Map ? [...snapshot.assets.values()] : [...snapshot.assets],
    };
  } finally {
    doc.destroy();
  }
}

const NativeWebSocket = window.WebSocket;
const sockets = new Set();
window.WebSocket = class extends NativeWebSocket {
  constructor(...args) {
    super(...args);
    sockets.add(this);
    this.addEventListener('close', () => sockets.delete(this));
  }
};

window.paintAuthorized = {
  async install(origin) {
    await uninstallSharedRooms(document);
    installSharedRooms(document, {
      create: () => createSharedRoomCoordinator({ target: document, api: createRoomApi({ origin }) }),
      automatic: false,
    });
  },
  controls: () => getSharedRoomControls(document).getSnapshot()?.getSnapshot(),
  status: () => getEditorStatus(document).getSnapshot(),
  participants: () => getPresenceParticipants(document).getSnapshot(),
  async source() {
    const source = await window.paintAuthorized.invoke('sharing-source', 'captureCurrent');
    return {
      width: source.width,
      height: source.height,
      layers: await Promise.all(
        source.layers.map(async (layer) => {
          const { pixels, object, ...metadata } = layer;
          const { originalRaster, ...details } = object ?? {};
          return {
            ...metadata,
            pixels: await sha256(pixels),
            object: object
              ? {
                  ...details,
                  ...(originalRaster
                    ? {
                        originalRaster: {
                          ...originalRaster,
                          pixels: await sha256(originalRaster.pixels),
                        },
                      }
                    : {}),
                }
              : null,
          };
        }),
      ),
    };
  },
  document: (which = 'cached') =>
    withRecord((record) =>
      describeDocument(which === 'confirmed' ? record.confirmed.document : record.document, record),
    ),
  serverDocument: () =>
    withRecord(async (record) => {
      const api = createRoomApi({ origin: record.origin });
      const state = await api.room(record, '/state');
      return describeDocument(decodeRoomBytes(state.update, limits.documentBytes), state);
    }),
  sendPresence(presence) {
    const socket = [...sockets].find((socket) => socket.readyState === 1 && socket.protocol === 'paint.v1');
    if (!socket) throw new Error('Authenticated test socket is unavailable.');
    socket.send(JSON.stringify({ v: 1, type: 'presence', presence }));
  },
  invoke(name, path, args = []) {
    return new Promise((resolve, reject) =>
      awaitPaintPort(document, name, (port) => {
        try {
          Promise.resolve(path.split('.').reduce((value, part) => value[part], port)(...args)).then(resolve, reject);
        } catch (error) {
          reject(error);
        }
      }),
    );
  },
  async records() {
    const storage = await openRoomStorage();
    try {
      return (await storage.list()).map(
        ({
          id,
          name,
          member,
          revision,
          pending,
          rejected,
          confirmed,
          documentVersion,
          epoch,
          latestEpoch,
          pendingGeneration,
        }) => ({
          id,
          name,
          memberId: member?.id,
          role: member?.role,
          revision,
          pending: pending.length,
          rejected,
          confirmedRevision: confirmed?.revision,
          documentVersion,
          epoch,
          latestEpoch,
          pendingGeneration: pendingGeneration
            ? { id: pendingGeneration.id, reason: pendingGeneration.reason, rejected: pendingGeneration.rejected }
            : undefined,
        }),
      );
    } finally {
      storage.close();
    }
  },
};
