// Generated from src/paint/engine/autosave-checkpoint.ts. Do not edit directly.
const same = (left, right) => left.length === right.length && left.every((item, i) => item === right[i]);
export function sameAutosaveCheckpoint(left, right) {
  return (
    left.id === right.id &&
    left.generation === right.generation &&
    left.revision === right.revision &&
    left.activeId === right.activeId &&
    same(left.past, right.past) &&
    same(left.next, right.next)
  );
}
export function createAutosaveCheckpoint() {
  let saved = null;
  return {
    current(context) {
      return saved !== null && sameAutosaveCheckpoint(saved, context);
    },
    mark(context, state, past, next) {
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
