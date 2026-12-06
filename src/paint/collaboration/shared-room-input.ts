import { validatePresenceIdentity } from './presence-identity';
import type { PresenceIdentity } from './presence-types';
import type { ShareCreationInput, SharePreview } from './shared-room-types';

export const initialSharedIdentity: PresenceIdentity = Object.freeze({ name: '', color: '#d4a84b' });
export const sharePreviewReasons = Object.freeze({
  busy: 'Complete the current edit before preparing an upload preview.',
  unsupported: 'This project contains content that cannot be shared yet. Export a copy before changing it.',
  limit: 'This project exceeds the shared-project size or layer limits.',
});

export function sharedProjectName(value: string): string | null {
  const name = value.trim();
  return name.length > 0 &&
    name.length <= 120 &&
    ![...name].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)
    ? name
    : null;
}

export function sharedRoomIdentity(identity: PresenceIdentity): PresenceIdentity | null {
  try {
    return validatePresenceIdentity(identity);
  } catch {
    return null;
  }
}

export function shareCreationInput(
  preview: SharePreview | null,
  name: string,
  identity: PresenceIdentity,
  consent: boolean,
): ShareCreationInput | null {
  const user = sharedRoomIdentity(identity);
  const projectName = sharedProjectName(name);
  if (!consent || !preview || preview.reason || !preview.id || !projectName || !user) return null;
  if (![preview.width, preview.height, preview.layers].every((value) => Number.isSafeInteger(value) && value > 0))
    return null;
  if (!Number.isSafeInteger(preview.bytes) || preview.bytes < 0) return null;
  return Object.freeze({ previewId: preview.id, name: projectName, identity: user, consent: true });
}

export function sharedBytes(bytes: number): string {
  if (!Number.isSafeInteger(bytes) || bytes < 0) return 'Unavailable';
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

export function sharedExpiry(expiresAt: number): string {
  const date = new Date(expiresAt);
  return Number.isFinite(date.getTime()) ? date.toLocaleString() : 'Unavailable';
}
