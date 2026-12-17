// Generated from src/paint/engine/recovery-preference.ts. Do not edit directly.
export const pausedRecoveryStatus = 'Autosave paused. Existing recent projects are retained.';
export function changeRecoveryPreference(enabled, ports) {
  ports.update(enabled);
  try {
    ports.persist(enabled ? 'on' : 'off');
  } catch {}
  if (enabled) {
    if (ports.current()) ports.status('Saved locally: ' + ports.projectName() + '. Original and undo/redo retained.');
    else ports.schedule();
  } else {
    ports.cancel();
    ports.status(pausedRecoveryStatus);
  }
}
