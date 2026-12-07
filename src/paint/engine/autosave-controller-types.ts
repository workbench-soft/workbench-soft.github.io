import type { CheckpointContext, RevisionState } from './autosave-checkpoint.js';
import type { AutosaveRecord, EncodeState } from './autosave-record.js';

export type AutosaveContext<S extends RevisionState> = CheckpointContext<S> & {
  name: string;
  original: S | null;
  ready: boolean;
  enabled: boolean;
  gesture: unknown;
  loading: boolean;
  opacityEdit: unknown;
};

export type AutosaveOptions<S extends RevisionState, E> = {
  read: () => AutosaveContext<S>;
  snapshot: () => S;
  encode: EncodeState<S, E>;
  write: (record: AutosaveRecord<E>) => Promise<unknown>;
  onStatus: (status: string) => void;
  onError: (error?: unknown) => void;
  onCheckpoint: () => void;
  onCommit: () => void;
};
