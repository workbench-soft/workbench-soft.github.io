// Generated from src/paint/engine/history.ts. Do not edit directly.
export function createHistory() {
  let past = [];
  let next = [];
  const resized = new WeakSet();

  function replace(undo, redo) {
    past = undo;
    next = redo;
  }

  function remember(before, trim) {
    past.push(before);
    next = [];
    trim(past);
  }

  function move(from, to, capture) {
    const state = from.pop();
    if (!state) return null;
    const current = capture();
    const resize = resized.has(state);
    if (resize) resized.add(current);
    to.push(current);
    return { state, clearMask: resize || current.activeId !== state.activeId };
  }

  return {
    get past() {
      return past;
    },
    get next() {
      return next;
    },
    get canUndo() {
      return past.length > 0;
    },
    get canRedo() {
      return next.length > 0;
    },
    resized,
    replace,
    reset: () => replace([], []),
    remember,
    undo: (capture) => move(past, next, capture),
    redo: (capture) => move(next, past, capture),
  };
}
