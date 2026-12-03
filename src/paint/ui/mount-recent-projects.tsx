import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { RecentProjects } from './RecentProjects';
import { RecentRecoverySettings } from './RecentRecoverySettings';
import { RecentPanelMessage, RecentPanelMore } from './RecentPanelControls';
import type { RecentRowsPort } from './recent-projects-types';

// Retain a React-owned body across Radix portal open/close without retaining legacy nodes.
export function mountRecentBody(host: HTMLElement, port: RecentRowsPort) {
  host.dataset.paintRecentBody = '';
  host.style.display = 'contents';
  const store = createStore(() => port.getState());
  const root = createRoot(host);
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
  return () => {
    unsubscribe();
    root.unmount();
    host.remove();
  };
}
