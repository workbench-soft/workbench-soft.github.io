type HistoryState = { activeId: number };

export function createHistory<T extends HistoryState>() {
  let past: T[] = [];
  let next: T[] = [];
  const resized = new WeakSet<T>();

  function replace(undo: T[], redo: T[]) {
    past = undo;
    next = redo;
  }

  function remember(before: T, trim: (states: T[]) => void) {
    past.push(before);
    next = [];
    trim(past);
  }

  function move(from: T[], to: T[], capture: () => T) {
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
    undo: (capture: () => T) => move(past, next, capture),
    redo: (capture: () => T) => move(next, past, capture),
  };
}
