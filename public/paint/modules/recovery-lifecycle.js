// Generated from src/paint/engine/recovery-lifecycle.ts. Do not edit directly.
export function createRecoveryLifecycle(ports) {
  function checkpoint(id) {
    try {
      ports.sessionStorage.setItem('paint-recent-project', id);
    } catch {}
  }
  function setEnabled(enabled) {
    ports.setEnabled(enabled);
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
      let previousId = null;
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
