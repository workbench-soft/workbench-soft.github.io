import { createAutosaveCheckpoint, sameAutosaveCheckpoint, type RevisionState } from './autosave-checkpoint.js';
import { encodeAutosaveRecord } from './autosave-record.js';
import type { AutosaveContext, AutosaveOptions } from './autosave-controller-types.js';

// Serialize writes, coalesce edits and keep a stable checkpoint across async encoding.
export function createAutosaveController<S extends RevisionState, E>(options: AutosaveOptions<S, E>) {
  const { read, snapshot, encode, write, onStatus, onError, onCheckpoint, onCommit } = options;
  let checkpoint = createAutosaveCheckpoint<S>();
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
    // Keep the queue usable after a failure; the operation's caller owns its feedback.
    queue = operation.catch(() => {});
    return operation;
  }
  function schedule() {
    const context = read();
    if (!context.ready || !context.enabled || !context.original || timer !== null || pending) return;
    if (current() && !context.opacityEdit) return;
    onStatus('Saving ' + context.name + ' locally…');
    timer = setTimeout(() => void flush(), 350);
  }
  async function commit(
    context: AutosaveContext<S>,
    state: S,
    past: readonly S[],
    next: readonly S[],
    target: typeof checkpoint,
  ) {
    const valid = (latest = read()) =>
      target === checkpoint && context.generation === latest.generation && latest.ready;
    try {
      if (!valid()) return false;
      const record = await encodeAutosaveRecord(context as AutosaveContext<S> & { original: S }, state, past, next, encode);
      const latest = read();
      if (!valid(latest) || !latest.enabled) return false;
      await write(record);
      if (!valid()) return false;
      mark(state, past, next);
      onCommit();
      if (read().enabled) onStatus('Saved locally: ' + context.name + '. Original and undo/redo retained.');
      return true;
    } catch {
      if (valid() && read().enabled) onError();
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
    const { past, next } = { past: context.past.slice(), next: context.next.slice() };
    const target = checkpoint;
    pending = enqueue(() => commit(context, state, past, next, target));
    let committed: boolean | undefined;
    try {
      committed = await pending;
    } finally {
      pending = null;
      // Retry only newer edits or a replacement checkpoint lifetime.
      const attempted = { ...context, revision: state.revision, activeId: state.activeId, past, next };
      if (committed || target !== checkpoint || !sameAutosaveCheckpoint(attempted, read())) schedule();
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
      checkpoint = createAutosaveCheckpoint<S>();
    },
  };
}
