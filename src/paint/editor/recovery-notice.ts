import { say } from './tool-settings.js';

export async function showRecoveryNotice(kind: 'copy' | 'damaged') {
  const path = '/paint/modules/recovery-notices.js';
  const notices: typeof import('../engine/recovery-notices.js') | null = await import(path).catch(() => null);
  if (notices) say(notices.recoveryNotice(kind, navigator.language));
}
