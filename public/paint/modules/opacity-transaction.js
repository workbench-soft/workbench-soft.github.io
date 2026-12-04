// Generated from src/paint/engine/opacity-transaction.ts. Do not edit directly.
export function createOpacityTransaction(capture) {
  let before = null;

  function isDirty(active) {
    const previous = before?.layers.find((item) => item.id === active?.id);
    return Boolean(previous && active && previous.opacity !== active.opacity);
  }

  return {
    get pending() {
      return before;
    },
    begin() {
      before ??= capture();
    },
    isDirty,
    settle(active) {
      if (!before) return null;
      const result = { before, changed: isDirty(active) };
      before = null;
      return result;
    },
    reset() {
      before = null;
    },
  };
}
