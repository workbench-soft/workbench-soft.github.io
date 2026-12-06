type FileSource = { name?: string };
type ProjectState = { width: number; height: number };
type LoadedProject<S> = {
  record: { name?: string; baseline?: unknown } | null;
  current: S;
  baseline: S;
  past: S[];
  next: S[];
};
type Ports<F, S, I> = {
  busy(): boolean;
  generation(): unknown;
  canReplace(): boolean;
  setLoading(loading: boolean): void;
  load(file: F | null, draftId: I | null): Promise<LoadedProject<S>>;
  confirmDiscard(message: string): Promise<boolean>;
  reset(width: number, height: number): void;
  restore(state: S): void;
  setBaseline(state: S): void;
  replaceHistory(past: S[], next: S[]): void;
  setName(name: string): void;
  setDraftId(id: I): void;
  checkpoint(state: S, past: S[], next: S[]): void;
  status(message: string): void;
  enableReset(): void;
  markSaved(): void;
  refreshHistory(): void;
  refreshRecent(): Promise<unknown>;
  recentOpen(): boolean;
  say(message: string): void;
  scheduleRecovery(): void;
};

export async function openLayeredProject<F extends FileSource, S extends ProjectState, I>(
  file: F | null,
  draftId: I | null,
  ports: Ports<F, S, I>,
) {
  if ((!file && !draftId) || ports.busy()) return;
  const generation = ports.generation();
  const currentRequest = () => generation === ports.generation() && ports.canReplace();
  const rejectStale = () => ports.say('Project opening cancelled. The active document changed.');
  ports.setLoading(true);
  try {
    const { record, current, baseline, past, next } = await ports.load(file, draftId);
    if (!currentRequest()) return rejectStale();
    if (!(await ports.confirmDiscard('Open project? Unsaved changes will be lost.'))) return;
    if (!currentRequest()) return rejectStale();
    ports.reset(current.width, current.height);
    ports.restore(current);
    ports.setBaseline(baseline);
    ports.replaceHistory(past, next);
    const name = record?.name || file?.name || 'Recovered artwork';
    ports.setName(name);
    if (draftId) {
      ports.setDraftId(draftId);
      if (record?.baseline) {
        ports.checkpoint(current, past, next);
        ports.status('Saved locally: ' + name + '. Original and undo/redo retained.');
      }
    }
    ports.enableReset();
    ports.markSaved();
    ports.refreshHistory();
    const opened = draftId
      ? record?.baseline
        ? 'Recent project opened with its edit history.'
        : 'Legacy draft opened. Its recovered state is the new original.'
      : 'Layered project opened.';
    // The document is already adopted; a list read failure cannot undo a successful open.
    try {
      await ports.refreshRecent();
      ports.say(opened);
    } catch {
      ports.say(opened + ' Could not refresh recent projects. Open Recent to retry.');
    }
    return true;
  } catch (error) {
    const message = error && typeof error === 'object' && 'message' in error ? error.message : null;
    ports.say((typeof message === 'string' && message) || 'Could not open project.');
    if (draftId && ports.recentOpen()) throw error;
  } finally {
    ports.setLoading(false);
    ports.scheduleRecovery();
  }
}
