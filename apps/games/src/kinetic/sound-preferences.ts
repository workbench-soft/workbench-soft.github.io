export const DEFAULT_VOLUME = 100;
export const VOLUME_KEY = 'kinetic-sound-volume';

export function normalizeVolume(value: number): number {
  return Number.isFinite(value) ? Math.round(Math.max(0, Math.min(100, value))) : DEFAULT_VOLUME;
}

export function readVolume(storage: Pick<Storage, 'getItem'> | undefined): number {
  try {
    const raw = storage?.getItem(VOLUME_KEY);
    return raw?.trim() ? normalizeVolume(Number(raw)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export function saveVolume(storage: Pick<Storage, 'setItem'> | undefined, volume: number) {
  try {
    storage?.setItem(VOLUME_KEY, String(normalizeVolume(volume)));
  } catch {
    // Audio remains usable without persistent storage.
  }
}
