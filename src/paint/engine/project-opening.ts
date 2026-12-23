type FileSource = { name?: string };
type ProjectState = { width: number; height: number };
type LoadedProject<S> = {
  record: { name?: string; baseline?: unknown } | null;
  current: S;
  baseline: S;
  past: S[];
  next: S[];
  damaged?: boolean;
};
type Ports<F, S, I> = {
  busy(): boolean;
  generation(): unknown;
  setLoading(loading: boolean): void;
  load(file: F | null, draftId: I | null): Promise<LoadedProject<S>>;
  confirmDiscard(message: string): Promise<boolean>;
  reset(width: number, height: number): void;
  restore(state: S): void;
  setBaseline(state: S): void;
  replaceHistory(past: S[], next: S[]): void;
  setName(name: string): void;
  setDraftId(id: I): void;
  checkpoint(state: S, past: S[], next: S[]): boolean;
  status(message: string, respectPreference?: true): void;
  enableReset(): void;
  markSaved(): void;
  refreshHistory(): void;
  refreshRecent(): Promise<unknown>;
  recentOpen(): boolean;
  damagedNotice(): void;
  say(message: string): void;
  scheduleRecovery(): void;
};

export async function openLayeredProject<F extends FileSource, S extends ProjectState, I>(
  file: F | null,
  draftId: I | null,
  ports: Ports<F, S, I>,
) {
  if (ports.busy()) return;
  const generation = ports.generation();
  const currentGeneration = () => {
    if (generation === ports.generation()) return true;
    ports.say('Project opening cancelled because the document changed.');
    return false;
  };
  ports.setLoading(true);
  try {
    const { record, current, baseline, past, next, damaged } = await ports.load(file, draftId);
    if (!currentGeneration() || !(await ports.confirmDiscard('Open project? Unsaved changes will be lost.'))) return;
    if (!currentGeneration()) return;
    ports.reset(current.width, current.height);
    ports.restore(current);
    ports.setBaseline(baseline);
    ports.replaceHistory(past, next);
    // A damaged record stays as it is. Its readable steps continue as a new project.
    const name = (record?.name || file?.name || 'Recovered artwork') + (damaged ? ' (2)' : '');
    ports.setName(name);
    if (draftId && !damaged) {
      ports.setDraftId(draftId);
      if (record?.baseline && ports.checkpoint(current, past, next)) {
        ports.status('Saved locally: ' + name + '. Original and undo/redo retained.', true);
      }
    }
    ports.enableReset();
    ports.markSaved();
    ports.refreshHistory();
    // The document is already adopted. A secondary list failure is not an open failure.
    try {
      await ports.refreshRecent();
    } catch {
      ports.status('Project opened, but Recent could not refresh. Open Recent to retry.');
    }
    ports.say(
      draftId
        ? record?.baseline
          ? 'Recent project opened with its edit history.'
          : 'Legacy draft opened. Its recovered state is the new original.'
        : 'Layered project opened.',
    );
    if (damaged) ports.damagedNotice();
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
