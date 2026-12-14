import { Fragment, h, render } from 'preact';
import { applyDocumentLang } from './i18n/lang.ts';
import { startupCopy } from './startup-copy.ts';

export const STARTUP_TIMEOUT = 30_000;

/** The static screen stays until the real menu or workshop replaces it. */
export async function startKinetic(load: () => Promise<void>) {
  const root = document.querySelector<HTMLElement>('[data-kinetic-startup]');
  const message = root?.querySelector<HTMLElement>('[data-startup-message]');
  if (!root || !message) return load();

  const t = startupCopy();
  applyDocumentLang(t.lang);
  const reload = () => location.reload();
  const show = (failed: boolean) =>
    render(
      h(
        Fragment,
        null,
        h('p', { role: 'status', 'data-startup-status': '' }, failed ? t.failed : t.loading),
        h('button', { type: 'button', 'data-startup-retry': '', hidden: !failed, onClick: reload }, t.reload),
      ),
      message,
    );
  // The server-rendered fallback is replaced in the same turn, not appended.
  message.replaceChildren();
  show(false);

  const showFailure = () => {
    if (!root.isConnected) return;
    root.dataset.failed = 'true';
    show(true);
  };
  const timeout = window.setTimeout(showFailure, STARTUP_TIMEOUT);
  try {
    await load();
    if (root.isConnected) showFailure();
  } catch (error) {
    if (!root.isConnected) throw error;
    showFailure();
    console.error('kinetic-startup-failed', error);
  } finally {
    window.clearTimeout(timeout);
  }
}
