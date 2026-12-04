import { createAutosaveCheckpoint, type CheckpointContext, type RevisionState } from './autosave-checkpoint.js';
import { encodeAutosaveRecord, type AutosaveRecord, type EncodeState } from './autosave-record.js';

type Context<S extends RevisionState> = CheckpointContext<S> & {
  name: string;
  original: S | null;
  ready: boolean;
  enabled: boolean;
  gesture: unknown;
  loading: boolean;
  opacityEdit: unknown;
};

type Options<S extends RevisionState, E> = {
  read: () => Context<S>;
  snapshot: () => S;
  encode: EncodeState<S, E>;
  write: (record: AutosaveRecord<E>) => Promise<unknown>;
  onStatus: (status: string) => void;
  onError: (error?: unknown) => void;
  onCheckpoint: () => void;
  onCommit: () => void;
};

// Serialize writes, coalesce edits and keep a stable checkpoint across async encoding.
export function createAutosaveController<S extends RevisionState, E>(options: Options<S, E>) {
  const { read, snapshot, encode, write, onStatus, onError, onCheckpoint, onCommit } = options;
  const checkpoint = createAutosaveCheckpoint<S>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: Promise<boolean> | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  const current = () => checkpoint.current(read());
  const cancel = () => {
    clearTimeout(timer ?? undefined);
    timer = null;
  };
  const mark = (state: S, past: readonly S[], next: readonly S[]) => {
    checkpoint.mark(read(), state, past, next);
    onCheckpoint();
  };
  function enqueue<T>(action: () => T | PromiseLike<T>) {
    const operation = queue.then(action);
    queue = operation.catch(onError);
    return operation;
  }
  function schedule() {
    const context = read();
    if (!context.ready || !context.enabled || !context.original || timer !== null || pending) return;
    if (current() && !context.opacityEdit) return;
    onStatus('Saving ' + context.name + ' locally…');
    timer = setTimeout(() => void flush(), 350);
  }
  async function commit(context: Context<S>, state: S, past: readonly S[], next: readonly S[]) {
    try {
      const record = await encodeAutosaveRecord(context as Context<S> & { original: S }, state, past, next, encode);
      const latest = read();
      if (context.generation !== latest.generation || !latest.enabled || !latest.ready) return false;
      await write(record);
      if (context.generation !== read().generation) return false;
      mark(state, past, next);
      onCommit();
      if (read().enabled) onStatus('Saved locally: ' + context.name + '. Original and undo/redo retained.');
      return true;
    } catch {
      onError();
      return false;
    }
  }
  async function flush(force = false): Promise<boolean> {
    cancel();
    const context = read();
    if (!context.original) return true;
    if (!context.ready || !context.enabled) return false;
    if (pending) {
      await pending;
      return force && !current() ? flush(true) : current();
    }
    if (context.gesture || (!force && context.loading) || context.opacityEdit) {
      schedule();
      return false;
    }
    if (current()) return true;
    const state = snapshot();
    const past = context.past.slice();
    const next = context.next.slice();
    pending = enqueue(() => commit(context, state, past, next));
    let committed: boolean | undefined;
    try {
      committed = await pending;
    } finally {
      pending = null;
      if (committed || context.generation !== read().generation) schedule();
    }
    return force && committed && !current() ? flush(true) : Boolean(committed);
  }
  return {
    current,
    schedule,
    flush,
    cancel,
    mark,
    enqueue,
    reset() {
      cancel();
      checkpoint.reset();
    },
  };
}
