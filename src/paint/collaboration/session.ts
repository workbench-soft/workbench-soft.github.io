import * as Y from 'yjs';
import { IndexeddbPersistence } from 'y-indexeddb';
import { WebsocketProvider } from 'y-websocket';
import { validateProviderUrl, validateRoomId } from './room-link';
import { createSessionState } from './session-state';
import { createSharedRasterDocument } from './shared-raster';
import { createSharedMetadata } from './shared-metadata';

export function createCollaborationSession(room: string, endpoint: string) {
  const roomId = validateRoomId(room);
  const server = validateProviderUrl(endpoint);
  const doc = new Y.Doc();
  const state = createSessionState();
  const raster = createSharedRasterDocument(doc);
  const metadata = createSharedMetadata(doc);
  const local = new IndexeddbPersistence('paint:room:v1:' + roomId, doc);
  const provider = new WebsocketProvider(server, roomId, doc, { connect: false });
  let destroyed = false;

  provider.on('status', ({ status }: { status: 'connecting' | 'connected' | 'disconnected' }) => {
    state.setState({ connection: status, ...(status !== 'connected' ? { synced: false } : {}) });
  });
  provider.on('sync', (synced: boolean) => state.setState({ synced }));
  provider.on('connection-error', () => state.setState({ error: 'Could not connect to the shared project.' }));
  provider.awareness.on('change', () => state.setState({ participants: provider.awareness.getStates().size }));
  provider.on('status', ({ status }: { status: string }) => {
    if (status === 'connected') state.setState({ error: null });
  });

  const ready = local.whenSynced.then(() => {
    if (destroyed) return;
    state.setState({ localReady: true, connection: 'connecting' });
    provider.connect();
  });
  void ready.catch(() => {
    if (!destroyed) state.setState({ error: 'Could not restore the local shared project.' });
  });

  function setPresence(name: string, color: string) {
    provider.awareness.setLocalStateField('user', { name: name.trim().slice(0, 80), color });
  }

  function setCursor(cursor: { x: number; y: number } | null) {
    if (cursor && (!Number.isFinite(cursor.x) || !Number.isFinite(cursor.y))) return;
    provider.awareness.setLocalStateField('cursor', cursor);
  }

  async function destroy() {
    if (destroyed) return;
    destroyed = true;
    provider.destroy();
    raster.destroy();
    try {
      await local.destroy();
    } finally {
      doc.destroy();
    }
  }

  return { doc, raster, metadata, state, ready, setPresence, setCursor, destroy };
}
