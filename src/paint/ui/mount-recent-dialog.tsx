import { connectPaintPort } from './paint-mount-lifecycle';
import { createPortal, flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { RecentDialog } from './RecentDialog';
import { RecentBody } from './RecentBody';
import type { RecentDialogPort } from './recent-dialog-types';

function mount(port: RecentDialogPort) {
  const legacy = document.getElementById('recoveryPanel');
  const trigger = document.getElementById('recentFiles');
  if (!(legacy instanceof HTMLDialogElement) || legacy.open || !trigger || !port.rows?.recovery) return;
  const parking = document.createElement('div');
  parking.hidden = true;
  const body = document.createElement('div');
  body.dataset.paintRecentBody = '';
  body.style.display = 'contents';
  const host = document.createElement('div');
  host.dataset.paintDialogRoot = 'recent';
  const root = createRoot(host);
  const store = createStore(() => port.rows.getState());
  const show = (open: boolean) => {
    flushSync(() =>
      root.render(
        <>
          {createPortal(<RecentBody store={store} port={port.rows} />, body)}
          <RecentDialog open={open} port={port} trigger={trigger} body={body} parking={parking} />
        </>,
      ),
    );
  };
  if (!port.register(show)) {
    root.unmount();
    return;
  }
  parking.append(body);
  legacy.remove();
  document.body.append(parking, host);
  store.setState(port.rows.getState());
  show(false);
  // Preserve synchronous row updates and paging focus without a second React root.
  const unsubscribe = port.rows.subscribe((state) => flushSync(() => store.setState(state)));
  return () => {
    unsubscribe();
    root.unmount();
    host.remove();
    parking.remove();
  };
}

export function installRecentDialog() {
  connectPaintPort(document, window, 'recent-dialog', mount);
}
