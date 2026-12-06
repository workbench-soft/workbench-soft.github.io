export type RevisionState = { revision: symbol; activeId: number };
export type CheckpointContext<S extends RevisionState> = RevisionState & {
  id: string;
  generation: symbol;
  past: readonly S[];
  next: readonly S[];
};

const same = <T>(left: readonly T[], right: readonly T[]) =>
  left.length === right.length && left.every((item, i) => item === right[i]);

export function createAutosaveCheckpoint<S extends RevisionState>() {
  let saved: CheckpointContext<S> | null = null;
  return {
    current(context: CheckpointContext<S>) {
      return Boolean(
        saved &&
        saved.id === context.id &&
        saved.generation === context.generation &&
        saved.revision === context.revision &&
        saved.activeId === context.activeId &&
        same(saved.past, context.past) &&
        same(saved.next, context.next),
      );
    },
    mark(context: CheckpointContext<S>, state: S, past: readonly S[], next: readonly S[]) {
      saved = {
        id: context.id,
        generation: context.generation,
        revision: state.revision,
        activeId: state.activeId,
        past: past.slice(),
        next: next.slice(),
      };
    },
    reset() {
      saved = null;
    },
  };
}
