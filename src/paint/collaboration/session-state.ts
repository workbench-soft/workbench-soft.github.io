import { createStore } from 'zustand/vanilla';

export type Connection = 'connecting' | 'connected' | 'disconnected';

export function createSessionState() {
  return createStore(() => ({
    connection: 'disconnected' as Connection,
    localReady: false,
    synced: false,
    participants: 0,
    error: null as string | null,
  }));
}
