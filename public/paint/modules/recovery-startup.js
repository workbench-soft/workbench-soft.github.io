// Generated from src/paint/engine/recovery-startup.ts. Do not edit directly.
export async function initializeRecovery(ports, reconnect = false) {
  const generation = ports.generation();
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
  try {
    if (reconnect) return ports.status('Projects stay in this browser.');
    const count = await ports.refreshRecent();
    let previousId = null;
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
    ports.schedule();
  }
}
