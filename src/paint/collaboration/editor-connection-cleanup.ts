// One failed engine/UI disposer must not leave observers or an UndoManager alive.
export function disposeEditorResources(disposers: readonly (() => void)[]) {
  const errors: unknown[] = [];
  for (const dispose of disposers) {
    try {
      dispose();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length === 1) throw errors[0];
  if (errors.length) throw new AggregateError(errors, 'Could not completely release the shared editor.');
}
