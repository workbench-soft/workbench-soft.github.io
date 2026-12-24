// Generated from src/paint/engine/project-commands.ts. Do not edit directly.
export function startRecentProject(name, ports) {
  ports.setName(name || 'Untitled');
  ports.setOriginal(ports.snapshot());
  ports.resetAutosave();
  ports.enableReset();
  ports.refreshDirtyState();
}
export function revertToOriginal(ports) {
  if (!ports.original() || ports.busy()) return;
  ports.settleOpacity();
  if (!ports.confirm('Revert to the original? You can undo this action.')) return;
  const before = ports.snapshot();
  ports.restore(ports.original());
  ports.clearMask();
  ports.remember(before);
  ports.dismissRecent();
  ports.say('Reverted to original. Undo restores your edits.');
  void ports.flushRecovery();
}
export async function saveLayeredProject(ports) {
  if (ports.busy()) return false;
  ports.settleOpacity();
  try {
    const state = ports.capture();
    ports.say('Saving project…');
    const contents = JSON.stringify(await ports.encode(state));
    if (contents.includes('"png":"data:,"')) throw Error();
    ports.download(contents);
    ports.markSaved(state);
    ports.say('Layered project saved.');
    return true;
  } catch {
    ports.say('Could not save the layered project.');
    return false;
  }
}
