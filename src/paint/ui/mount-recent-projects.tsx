import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { RecentProjects } from './RecentProjects';
import { RecentRecoverySettings } from './RecentRecoverySettings';
import { RecentPanelMessage, RecentPanelMore } from './RecentPanelControls';
import type { RecentRowsPort } from './recent-projects-types';

export function installRecentProjects() {
  const list = document.getElementById('recentList');
  if (!list) return;
  function mount(port: RecentRowsPort) {
    if (!list || list.hasAttribute('data-paint-react')) return;
    const message = document.getElementById('recentMessage');
    const more = document.getElementById('recentMore');
    const settings = list.ownerDocument.getElementById('recoveryEnabled')?.closest('.recent-settings');
    if (!message || !more || !settings || !port.recovery) return;
    const host = document.createElement('div');
    host.dataset.paintRecentBody = '';
    host.style.display = 'contents';
    const store = createStore(() => port.getState());
    const root = createRoot(host);
    // Claim the native controller before replacing its nodes. Its focus operations resolve the current list.
    list.setAttribute('data-paint-react', '');
    message.replaceWith(host);
    list.remove();
    more.remove();
    settings.remove();
    flushSync(() =>
      root.render(
        <>
          <RecentPanelMessage store={store} />
          <RecentProjects store={store} runAction={port.runAction} />
          <RecentPanelMore store={store} expand={port.expand} />
          <RecentRecoverySettings view={port.recovery} />
        </>,
      ),
    );
    const unsubscribe = port.subscribe((state) => flushSync(() => store.setState(state)));
    function dispose(event: PageTransitionEvent) {
      if (event.persisted) return;
      window.removeEventListener('pagehide', dispose);
      unsubscribe();
      root.unmount();
      host.remove();
    }
    window.addEventListener('pagehide', dispose);
  }
  const request = () => list.dispatchEvent(new CustomEvent('paint:request-recent-rows', { detail: mount }));
  list.addEventListener('paint:recent-rows-ready', request, { once: true });
  request();
}
