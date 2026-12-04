import type { ProjectSession } from './project-session.js';

type Ports<S> = {
  session: ProjectSession<S>;
  busy(): boolean;
  settleOpacity(): void;
  download(): void;
  markSaved(): void;
  confirm(message: string): boolean;
  snapshot(): S;
  restore(state: S): void;
  clearSelection(): void;
  remember(state: S): void;
  dismissRecent(): void;
  flushRecovery(): Promise<unknown>;
  recoveryError(): void;
  say(message: string): void;
};

export function createProjectCommands<S>(ports: Ports<S>) {
  const available = () => !ports.busy() && !ports.session.loading;
  return {
    save() {
      if (!available()) return false;
      ports.settleOpacity();
      try {
        ports.download();
        ports.markSaved();
        ports.say('Layered project saved.');
        return true;
      } catch {
        ports.say('Could not save the layered project.');
        return false;
      }
    },
    revert() {
      const original = ports.session.original;
      if (!original || !available()) return false;
      ports.settleOpacity();
      if (!ports.confirm('Revert to the original? You can undo this action.')) return false;
      const before = ports.snapshot();
      ports.restore(original);
      ports.clearSelection();
      ports.remember(before);
      ports.dismissRecent();
      ports.say('Reverted to original. Undo restores your edits.');
      void ports.flushRecovery().catch(ports.recoveryError);
      return true;
    },
  };
}
