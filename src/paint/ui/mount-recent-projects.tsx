import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { RecentProjects } from './RecentProjects';
import { RecentPanelControls } from './RecentPanelControls';
import type { RecentRowsPort } from './recent-projects-types';

export function installRecentProjects() {
  const list = document.getElementById('recentList');
  if (!list) return;
  function mount(port: RecentRowsPort) {
    if (!list || list.hasAttribute('data-paint-react')) return;
    const message = document.getElementById('recentMessage');
    const more = document.getElementById('recentMore');
    if (!message || !more) return;
    const messageHost = document.createElement('div');
    const moreHost = document.createElement('div');
    message.replaceWith(messageHost);
    more.replaceWith(moreHost);
    const store = createStore(() => port.getState());
    const root = createRoot(list);
    list.setAttribute('data-paint-react', '');
    flushSync(() =>
      root.render(
        <>
          <RecentProjects store={store} runAction={port.runAction} />
          <RecentPanelControls store={store} expand={port.expand} messageHost={messageHost} moreHost={moreHost} />
        </>,
      ),
    );
    const unsubscribe = port.subscribe((state) => flushSync(() => store.setState(state)));
    function dispose(event: PageTransitionEvent) {
      if (event.persisted) return;
      window.removeEventListener('pagehide', dispose);
      unsubscribe();
      root.unmount();
      messageHost.remove();
      moreHost.remove();
    }
    window.addEventListener('pagehide', dispose);
  }
  const request = () => list.dispatchEvent(new CustomEvent('paint:request-recent-rows', { detail: mount }));
  list.addEventListener('paint:recent-rows-ready', request, { once: true });
  request();
}
