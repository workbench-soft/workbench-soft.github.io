export type RevisionState = { revision: symbol; activeId: number };
export type CheckpointContext<S extends RevisionState> = RevisionState & {
  id: string;
  generation: symbol;
  past: readonly S[];
  next: readonly S[];
};

const same = <T>(left: readonly T[], right: readonly T[]) =>
  left.length === right.length && left.every((item, i) => item === right[i]);

export function sameAutosaveCheckpoint<S extends RevisionState>(
  left: CheckpointContext<S>,
  right: CheckpointContext<S>,
) {
  return (
    left.id === right.id &&
    left.generation === right.generation &&
    left.revision === right.revision &&
    left.activeId === right.activeId &&
    same(left.past, right.past) &&
    same(left.next, right.next)
  );
}

export function createAutosaveCheckpoint<S extends RevisionState>() {
  let saved: CheckpointContext<S> | null = null;
  return {
    current(context: CheckpointContext<S>) {
      return saved !== null && sameAutosaveCheckpoint(saved, context);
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
