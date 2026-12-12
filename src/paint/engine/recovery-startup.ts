type Ports<D> = {
  preference(): string | null;
  generation(): unknown;
  setEnabled(enabled: boolean): void;
  openDatabase(unavailable: () => void): Promise<D>;
  setDatabase(database: D): void;
  setReady(ready: boolean): void;
  refreshRecent(): Promise<number>;
  previousId(): string | null;
  state(): { hasOriginal: boolean; busy: boolean };
  hasRecent(id: string): boolean;
  openRecent(id: string): Promise<unknown>;
  status(message: string): void;
  schedule(): void;
  error(): void;
};

export async function initializeRecovery<D>(ports: Ports<D>, reconnect = false) {
  const generation = ports.generation();
  // A blocked preference store must not disable available project storage.
  try {
    if (!reconnect) ports.setEnabled(ports.preference() !== 'off');
  } catch {}
  try {
    const database = await ports.openDatabase(() => {
      ports.setReady(false);
      ports.error();
    });
    ports.setDatabase(database);
    ports.setReady(true);
  } catch {
    ports.error();
    return;
  }
  // A retry reconnects storage without restoring a previous project or rereading preferences.
  if (reconnect) {
    ports.status('Projects stay in this browser.');
    return ports.schedule();
  }
  try {
    const count = await ports.refreshRecent();
    let previousId: string | null = null;
    // Session restoration is optional.
    try {
      previousId = ports.previousId();
    } catch {}
    const { hasOriginal, busy } = ports.state();
    if (generation === ports.generation() && previousId && !hasOriginal && !busy && ports.hasRecent(previousId))
      await ports.openRecent(previousId);
    if (!ports.state().hasOriginal)
      ports.status(count ? 'Select a recent file to continue editing.' : 'Projects stay in this browser.');
  } catch {
    ports.error();
  } finally {
    // Recent loading is secondary to the recovery database and current artwork.
    ports.schedule();
  }
}
