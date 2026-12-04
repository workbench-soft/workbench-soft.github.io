import type { ProjectSession } from './project-session.js';

type State = { width: number; height: number };
type Loaded<S> = {
  record?: { name?: string; baseline?: unknown } | null;
  current: S;
  baseline: S;
  past: S[];
  next: S[];
};
type Ports<S, F> = {
  session: ProjectSession<S>;
  busy(): boolean;
  generation(): unknown;
  load(file: F | null, draftId: string | null): Promise<Loaded<S>>;
  confirmDiscard(message: string): Promise<boolean>;
  replaceDocument(state: S): void;
  replaceHistory(past: S[], next: S[]): void;
  markRecovery(state: S, past: S[], next: S[]): void;
  canReset(value: boolean): void;
  markSaved(): void;
  refreshHistory(): void;
  refreshRecent(): Promise<unknown>;
  recentIsOpen(): boolean;
  recoveryStatus(message: string): void;
  recoveryError(): void;
  scheduleRecovery(): void;
  say(message: string): void;
};

export function createProjectOpener<S extends State, F extends { name?: string }>(ports: Ports<S, F>) {
  const { session } = ports;
  return async function openProject(file: F | null, draftId: string | null = null) {
    if ((!file && !draftId) || ports.busy()) return false;
    const owner = session.beginLoad();
    if (!owner) return false;
    const generation = ports.generation();
    const current = () => generation === ports.generation() && !ports.busy();
    try {
      const loaded = await ports.load(file, draftId);
      if (!current() || !(await ports.confirmDiscard('Open project? Unsaved changes will be lost.'))) return false;
      if (!current()) return false;
      const { record, current: state, baseline, past, next } = loaded;
      ports.replaceDocument(state);
      session.adopt(baseline, record?.name || file?.name || 'Recovered artwork', draftId);
      ports.replaceHistory(past, next);
      if (draftId && record?.baseline) {
        ports.markRecovery(state, past, next);
        ports.recoveryStatus('Saved locally: ' + session.name + '. Original and undo/redo retained.');
      }
      ports.canReset(true);
      ports.markSaved();
      ports.refreshHistory();
      // A failed list refresh must not report a successfully adopted project as unopened.
      try {
        await ports.refreshRecent();
      } catch {
        ports.recoveryError();
      }
      ports.say(
        draftId
          ? record?.baseline
            ? 'Recent project opened with its edit history.'
            : 'Legacy draft opened. Its recovered state is the new original.'
          : 'Layered project opened.',
      );
      return true;
    } catch (error) {
      ports.say(error instanceof Error ? error.message : 'Could not open project.');
      if (draftId && ports.recentIsOpen()) throw error;
      return false;
    } finally {
      session.finishLoad(owner);
      ports.scheduleRecovery();
    }
  };
}
