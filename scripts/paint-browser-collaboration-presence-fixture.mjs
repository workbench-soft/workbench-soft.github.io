// Bounded awareness relay for browser tests. It never opens a network provider.
import { connectSharedPresence } from '../src/paint/collaboration/presence-controller.ts';
import { getPresenceParticipants } from '../src/paint/collaboration/presence-participants.ts';

export function createBrowserPresence(target) {
  let connection;
  let clientID = 0;
  let writes = 0;
  const states = new Map();
  const listeners = new Set();
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const awareness = {
    get clientID() {
      return clientID;
    },
    getStates: () => states,
    setLocalStateField(field, value) {
      writes++;
      states.set(clientID, { ...states.get(clientID), [field]: value });
      emit();
    },
    on(_event, listener) {
      listeners.add(listener);
    },
    off(_event, listener) {
      listeners.delete(listener);
    },
  };
  return {
    attach(id, identity) {
      if (connection) throw new Error('Browser presence is already attached.');
      clientID = id;
      connection = connectSharedPresence({
        target,
        awareness,
        identity,
        visibility: document,
        size: () => ({ width: 960, height: 600 }),
      });
    },
    export: () => [...states],
    apply(incoming) {
      if (!Array.isArray(incoming) || incoming.length > 32) throw new Error('Invalid test awareness relay.');
      for (const [id, state] of incoming) if (id !== clientID) states.set(id, state);
      emit();
    },
    local: () => states.get(clientID)?.paint,
    counts: () => ({ writes, listeners: listeners.size }),
    participants: () => getPresenceParticipants(target).getSnapshot(),
    setVisibility(value) {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    },
    dispose() {
      connection?.dispose();
      connection = undefined;
    },
  };
}
