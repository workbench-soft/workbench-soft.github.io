// Generated from src/paint/engine/autosave-checkpoint.ts. Do not edit directly.
const same = (left, right) => left.length === right.length && left.every((item, i) => item === right[i]);

export function createAutosaveCheckpoint() {
  let saved = null;
  return {
    current(context) {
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
