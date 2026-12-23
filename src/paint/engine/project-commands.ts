type BaselinePorts<S> = {
  setName(name: string): void;
  snapshot(): S;
  setOriginal(state: S): void;
  resetAutosave(): void;
  enableReset(): void;
  refreshDirtyState(): void;
};

export function startRecentProject<S>(name: string | null | undefined, ports: BaselinePorts<S>) {
  ports.setName(name || 'Untitled');
  ports.setOriginal(ports.snapshot());
  ports.resetAutosave();
  ports.enableReset();
  ports.refreshDirtyState();
}

type ResetPorts<S> = {
  original(): S | null;
  busy(): boolean;
  settleOpacity(): void;
  confirm(message: string): boolean;
  snapshot(): S;
  restore(state: S): void;
  clearMask(): void;
  remember(state: S): void;
  dismissRecent(): void;
  say(message: string): void;
  flushRecovery(): Promise<unknown>;
};

export function revertToOriginal<S>(ports: ResetPorts<S>) {
  if (!ports.original() || ports.busy()) return;
  ports.settleOpacity();
  if (!ports.confirm('Revert to the original? You can undo this action.')) return;
  const before = ports.snapshot();
  ports.restore(ports.original()!);
  ports.clearMask();
  ports.remember(before);
  ports.dismissRecent();
  ports.say('Reverted to original. Undo restores your edits.');
  void ports.flushRecovery();
}

type SavePorts<S> = {
  busy(): boolean;
  settleOpacity(): void;
  capture(): S;
  encode(state: S): Promise<unknown>;
  download(contents: string): void;
  markSaved(state: S): void;
  say(message: string): void;
};

export async function saveLayeredProject<S>(ports: SavePorts<S>) {
  if (ports.busy()) return false;
  ports.settleOpacity();
  try {
    const state = ports.capture();
    ports.say('Saving project…');
    const contents = JSON.stringify(await ports.encode(state));
    // A canvas that cannot be encoded returns an empty data URL instead of throwing.
    if (contents.includes('"png":"data:,"')) throw Error();
    ports.download(contents);
    // Edits made while encoding are not in the file, so only the captured state is saved.
    ports.markSaved(state);
    ports.say('Layered project saved.');
    return true;
  } catch {
    ports.say('Could not save the layered project.');
    return false;
  }
}
