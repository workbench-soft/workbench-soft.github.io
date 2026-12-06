export type EditorConnectionSnapshot = {
  status: 'waiting' | 'connected' | 'blocked' | 'disposed';
  error: string | null;
};

export function createEditorConnectionState(onError: (error: unknown) => void) {
  let snapshot: EditorConnectionSnapshot = { status: 'waiting', error: null };
  const listeners = new Set<() => void>();
  const update = (status: EditorConnectionSnapshot['status'], error: string | null = null) => {
    if (snapshot.status === status && snapshot.error === error) return;
    snapshot = { status, error };
    for (const listener of listeners) listener();
  };
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update,
    block(error: unknown) {
      if (snapshot.status === 'disposed') return;
      update('blocked', error instanceof Error ? error.message : 'Shared editing could not continue.');
      onError(error);
    },
  };
}
