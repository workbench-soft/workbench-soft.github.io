import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { RecentProjects } from './RecentProjects';
import type { RecentRowsPort } from './recent-projects-types';

export function installRecentProjects() {
  const list = document.getElementById('recentList');
  if (!list) return;
  function mount(port: RecentRowsPort) {
    if (!list || list.hasAttribute('data-paint-react')) return;
    const store = createStore(() => port.getState());
    const root = createRoot(list);
    list.setAttribute('data-paint-react', '');
    flushSync(() => root.render(<RecentProjects store={store} runAction={port.runAction} />));
    const unsubscribe = port.subscribe((state) => flushSync(() => store.setState(state)));
    function dispose(event: PageTransitionEvent) {
      if (event.persisted) return;
      window.removeEventListener('pagehide', dispose);
      unsubscribe();
      root.unmount();
    }
    window.addEventListener('pagehide', dispose);
  }
  const request = () => list.dispatchEvent(new CustomEvent('paint:request-recent-rows', { detail: mount }));
  list.addEventListener('paint:recent-rows-ready', request, { once: true });
  request();
}
