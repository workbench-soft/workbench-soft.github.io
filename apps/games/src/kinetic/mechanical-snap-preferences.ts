const key = 'kinetic.mechanical-snap.v1';

export function readMechanicalSnap(storage?: Pick<Storage, 'getItem'>): boolean {
  try {
    return storage?.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function saveMechanicalSnap(enabled: boolean, storage?: Pick<Storage, 'setItem'>) {
  try {
    storage?.setItem(key, String(enabled));
  } catch {
    // The current setting stays usable when local storage is unavailable.
  }
}
