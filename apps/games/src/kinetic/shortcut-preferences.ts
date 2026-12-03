const preferenceKey = 'kinetic.keyboard-shortcuts';

export function readShortcuts(storage: Pick<Storage, 'getItem'> | undefined): boolean {
  try {
    return storage?.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

export function saveShortcuts(storage: Pick<Storage, 'setItem'> | undefined, enabled: boolean) {
  try {
    storage?.setItem(preferenceKey, enabled ? 'on' : 'off');
  } catch {
    // The preference remains usable for the current session.
  }
}
