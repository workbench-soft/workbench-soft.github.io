import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RecentDialog } from './RecentDialog';
import { mountRecentBody } from './mount-recent-projects';
import type { RecentDialogPort } from './recent-dialog-types';

function mount(port: RecentDialogPort) {
  const legacy = document.getElementById('recoveryPanel');
  const trigger = document.getElementById('recentFiles');
  if (!(legacy instanceof HTMLDialogElement) || legacy.open || !trigger || !port.rows?.recovery) return;
  const parking = document.createElement('div');
  parking.hidden = true;
  const body = document.createElement('div');
  const host = document.createElement('div');
  const root = createRoot(host);
  const show = (open: boolean) => {
    flushSync(() =>
      root.render(<RecentDialog open={open} port={port} trigger={trigger} body={body} parking={parking} />),
    );
  };
  if (!port.register(show)) {
    root.unmount();
    return;
  }
  // The native dialog is only a fallback, never a source of React children.
  parking.append(body);
  legacy.remove();
  document.body.append(parking, host);
  const disposeBody = mountRecentBody(body, port.rows);

  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    root.unmount();
    disposeBody();
    host.remove();
    parking.remove();
  }
  window.addEventListener('pagehide', dispose);
}

export function installRecentDialog() {
  const request = () => document.dispatchEvent(new CustomEvent('paint:request-recent-dialog', { detail: mount }));
  document.addEventListener('paint:recent-dialog-ready', request, { once: true });
  request();
}
