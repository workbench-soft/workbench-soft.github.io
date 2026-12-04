type Preferences = { getItem(key: string): string | null; setItem(key: string, value: string): void };
type Ports<D> = {
  preferences: Preferences;
  sessionStorage: Preferences;
  openDatabase(onUnavailable: () => void): Promise<D>;
  ready(database: D | null): void;
  hasOriginal(): boolean;
  busy(): boolean;
  generation(): unknown;
  refreshRecent(): Promise<number>;
  hasRecent(id: string): boolean;
  openRecent(id: string): Promise<unknown>;
  setEnabled(value: boolean): void;
  current(): boolean;
  name(): string;
  schedule(): void;
  cancel(): void;
  status(message: string): void;
  error(): void;
};

export function createRecoveryLifecycle<D>(ports: Ports<D>) {
  function checkpoint(id: string) {
    // Recent projects remain available when browser session preferences are blocked.
    try {
      ports.sessionStorage.setItem('paint-recent-project', id);
    } catch {}
  }
  function setEnabled(enabled: boolean) {
    ports.setEnabled(enabled);
    // The preference still applies to this tab when storage is blocked.
    try {
      ports.preferences.setItem('paint-local-recovery', enabled ? 'on' : 'off');
    } catch {}
    if (enabled) {
      if (ports.current()) ports.status('Saved locally: ' + ports.name() + '. Original and undo/redo retained.');
      else ports.schedule();
    } else {
      ports.cancel();
      ports.status('Autosave paused. Existing recent projects are retained.');
    }
  }
  async function initialize() {
    const generation = ports.generation();
    // Browser preferences may be blocked while IndexedDB is available.
    try {
      ports.setEnabled(ports.preferences.getItem('paint-local-recovery') !== 'off');
    } catch {}
    try {
      const database = await ports.openDatabase(() => {
        ports.ready(null);
        ports.error();
      });
      ports.ready(database);
      const count = await ports.refreshRecent();
      let previousId: string | null = null;
      // Automatic restoration is optional.
      try {
        previousId = ports.sessionStorage.getItem('paint-recent-project');
      } catch {}
      if (
        previousId &&
        generation === ports.generation() &&
        !ports.hasOriginal() &&
        !ports.busy() &&
        ports.hasRecent(previousId)
      ) {
        await ports.openRecent(previousId);
      }
      if (!ports.hasOriginal())
        ports.status(count ? 'Select a recent file to continue editing.' : 'Projects stay in this browser.');
      ports.schedule();
    } catch {
      ports.error();
    }
  }
  return { initialize, setEnabled, checkpoint };
}
