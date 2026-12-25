import type { SharedRoomError } from './shared-room-types';
import type { RoomCredential } from './room-api';
import type { RoomHttpOptions } from './room-http';
import type { CorrectionProjection } from './document-v3-projection';
import type { RoomV3State } from './room-v3-state';
import type { RoomSocket, RoomScheduler } from './room-session-types';
import type { CorrectionTarget } from './document-v3-read';
import type { LayerColorCorrection } from '../engine/color-correction-layer';

export type V3SessionPhase = 'idle' | 'connecting' | 'ready' | 'offline' | 'blocked' | 'closed';
export type V3SessionStatus = {
  phase: V3SessionPhase;
  busy: boolean;
  revision: number | null;
  pending: boolean;
  /** Finished strokes on this device that no request carries yet. */
  queued: number;
  /** The queued strokes, the saved request and a stroke that is being written. */
  waiting: number;
  /** A finished stroke is being written on this device. */
  saving: boolean;
  /** A new stroke may start. */
  canDraw: boolean;
  /** Drawing goes on without a connection. */
  offline: boolean;
  /** A finished stroke can be kept, even while another one is on its way. */
  accepts: boolean;
  /** The last stroke didn't fit on this device. */
  full: boolean;
  rejected: boolean;
  error: SharedRoomError | null;
  canUndo: boolean;
  canRedo: boolean;
};
export type V3SessionOptions = Omit<RoomHttpOptions, 'signal' | 'documentVersion'> & {
  credential: RoomCredential;
  memberId: string;
  epoch: number;
  minimumRevision?: number;
  consent: true;
  assertActive: () => void;
  publish: (projection: CorrectionProjection, state: RoomV3State) => void | Promise<void>;
  changed?: (status: V3SessionStatus) => void;
  websocket?: (url: string, protocols: string[]) => RoomSocket;
  scheduler?: RoomScheduler;
  /** Says when the network is back. A browser uses its window. */
  events?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
  journalName?: string;
  assetDatabase?: string;
  uuid?: () => string;
  // The experimental checkpoint command is not exposed by the public editor yet.
  enableCheckpoints?: true;
  enableRestores?: true;
};
export type V3CorrectionInput = {
  epoch: number;
  revision: number;
  target: CorrectionTarget;
  correction: LayerColorCorrection | null;
};

export type V3RestoreInput = {
  epoch: number;
  revision: number;
  currentEpoch: number;
  currentRevision: number;
};
