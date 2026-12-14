import { applyDocumentLang } from '../kinetic/i18n/lang.ts';
import { startupCopy } from '../kinetic/startup-copy.ts';

export const STARTUP_TIMEOUT = 30_000;

/** The static screen stays until the real menu or workshop replaces it. */
export async function startKinetic(load: () => Promise<void>) {
  const root = document.querySelector<HTMLElement>('[data-kinetic-startup]');
  const status = root?.querySelector<HTMLElement>('[data-startup-status]');
  const retry = root?.querySelector<HTMLButtonElement>('[data-startup-retry]');
  if (!root || !status || !retry) return load();

  const t = startupCopy();
  applyDocumentLang(t.lang);
  status.textContent = t.loading;
  retry.textContent = t.reload;
  retry.addEventListener('click', () => location.reload(), { once: true });

  const showFailure = () => {
    if (!root.isConnected) return;
    root.dataset.failed = 'true';
    status.textContent = t.failed;
    retry.hidden = false;
  };
  const timeout = window.setTimeout(showFailure, STARTUP_TIMEOUT);
  try {
    await load();
    if (root.isConnected) showFailure();
  } catch (error) {
    if (!root.isConnected) throw error;
    showFailure();
    console.error('Kinetic startup failed', error);
  } finally {
    window.clearTimeout(timeout);
  }
}
