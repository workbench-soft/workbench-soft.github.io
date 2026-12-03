import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RecentDialog } from './RecentDialog';
import type { RecentDialogPort } from './recent-dialog-types';

function mount(port: RecentDialogPort) {
  const legacy = document.getElementById('recoveryPanel');
  const trigger = document.getElementById('recentFiles');
  const close = document.getElementById('recentClose');
  const heading = legacy?.querySelector('.recent-heading');
  if (!(legacy instanceof HTMLDialogElement) || legacy.open || !trigger || !close || !heading) return;
  const parking = document.createElement('div');
  parking.hidden = true;
  const body = document.createElement('div');
  const host = document.createElement('div');
  const root = createRoot(host);
  const show = (open: boolean) => {
    flushSync(() =>
      root.render(
        <RecentDialog open={open} port={port} trigger={trigger} close={close} body={body} parking={parking} />,
      ),
    );
  };
  if (!port.register(show)) {
    root.unmount();
    return;
  }
  for (const child of Array.from(legacy.children)) {
    if (child !== heading) body.append(child);
  }
  parking.append(close, body);
  document.body.append(parking, host);
  legacy.remove();

  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    root.unmount();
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
