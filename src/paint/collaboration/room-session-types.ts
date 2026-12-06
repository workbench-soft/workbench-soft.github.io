import type * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import type { RoomApi } from './room-api';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import type { DocumentV2Snapshot } from './document-v2-read';

export type RoomPauseReason = 'access' | 'storage' | 'commit';
export type RoomSocket = Pick<
  WebSocket,
  'readyState' | 'bufferedAmount' | 'protocol' | 'send' | 'close' | 'addEventListener' | 'removeEventListener'
>;
export type RoomScheduler = {
  schedule: (run: () => void, delay: number) => unknown;
  cancel: (handle: unknown) => void;
};
export type RoomSessionOptions = {
  api: RoomApi;
  storage: RoomStorage;
  record: StoredRoom;
  doc: Y.Doc;
  state: State;
  offline?: boolean;
  ensureAssets?: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  uploadAssets?: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  websocket?: (url: string, protocols: string[]) => RoomSocket;
  events?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
  online?: () => boolean;
  now?: () => number;
  uuid?: () => string;
  scheduler?: RoomScheduler;
};
export const roomScheduler: RoomScheduler = {
  schedule: (run, delay) => setTimeout(run, delay),
  cancel: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};
export const roomUpdateId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
