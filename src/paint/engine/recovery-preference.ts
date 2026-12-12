export const pausedRecoveryStatus = 'Autosave paused. Existing recent projects are retained.';

type Ports = {
  update(enabled: boolean): void;
  persist(value: 'on' | 'off'): void;
  current(): boolean;
  projectName(): string;
  status(message: string): void;
  schedule(): void;
  cancel(): void;
};

export function changeRecoveryPreference(enabled: boolean, ports: Ports) {
  ports.update(enabled);
  // The setting still applies for this tab if preferences are unavailable.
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
