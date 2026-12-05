type OpacityLayer = { id: number; opacity: number };
type Snapshot = { layers: readonly OpacityLayer[] };

export function createOpacityTransaction<T extends Snapshot>(capture: () => T) {
  let before: T | null = null;

  function isDirty(active: OpacityLayer | undefined) {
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
    settle(active: OpacityLayer | undefined) {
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
