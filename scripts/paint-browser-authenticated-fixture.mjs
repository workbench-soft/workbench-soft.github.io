// Integration-test configuration only: the shipped editor never offers an endpoint selector.
import { installSharedRooms, uninstallSharedRooms } from '../src/paint/collaboration/install-shared-rooms.ts';
import { createSharedRoomCoordinator } from '../src/paint/collaboration/room-coordinator.ts';
import { createRoomApi } from '../src/paint/collaboration/room-api.ts';
import { getEditorStatus } from '../src/paint/collaboration/editor-status.ts';
import { openRoomStorage } from '../src/paint/collaboration/room-storage.ts';
import { getSharedRoomControls } from '../src/paint/collaboration/shared-room-port.ts';
import { getPresenceParticipants } from '../src/paint/collaboration/presence-participants.ts';
import { awaitPaintPort } from '../public/paint/modules/paint-port-registry.js';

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
      return (await storage.list()).map(({ id, name, member, revision, pending, rejected, confirmed }) => ({
        id,
        name,
        memberId: member?.id,
        role: member?.role,
        revision,
        pending: pending.length,
        rejected,
        confirmedRevision: confirmed?.revision,
      }));
    } finally {
      storage.close();
    }
  },
};
