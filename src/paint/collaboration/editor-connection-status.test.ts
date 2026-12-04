import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus } from './editor-status';
import type { EditorStatusError, EditorStatusSnapshot } from './editor-status-types';

const peers: ReturnType<typeof editorFixture>[] = [];
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
});

describe('authoritative editor status source', () => {
  it.each(['storage', 'commit', 'access', null] as const)(
    'preserves the %s failure when a paused session no longer returns an editable role',
    async (failure: EditorStatusError | null) => {
      let paused = false;
      let snapshot: Partial<EditorStatusSnapshot> = {
        connection: 'connected',
        providerSynced: true,
        localReady: true,
        pendingOperations: 1,
        error: null,
      };
      const listeners = new Set<() => void>();
      const peer = editorFixture(sharedFixtureDocument(), {
        role: () => {
          if (paused) throw new Error('Paused session');
          return 'editor';
        },
        statusSource: {
          getSnapshot: () => snapshot,
          subscribe(listener) {
            listeners.add(listener);
            return () => {
              listeners.delete(listener);
            };
          },
        },
      });
      peers.push(peer);
      expect(await peer.mount()).toBe(true);
      paused = true;
      snapshot = { ...snapshot, error: failure, connection: 'offline', durable: false };
      for (const listener of listeners) listener();
      expect(getEditorStatus(peer.target).getSnapshot()).toMatchObject({ error: failure ?? 'access', durable: false });
      peer.connection.refresh();
      // A further source notification must not overwrite the authoritative failure after the engine freezes.
      for (const listener of listeners) listener();
      expect(getEditorStatus(peer.target).getSnapshot()?.error).toBe(failure ?? 'access');
      expect(peer.commands().access('brush').allowed).toBe(false);
      peer.connection.dispose();
      expect(listeners.size).toBe(0);
    },
  );
});
