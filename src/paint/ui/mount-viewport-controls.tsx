import { connectPaintPorts } from './paint-grouped-port-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { createStore } from 'zustand/vanilla';
import { ViewportControls } from './ViewportControls';
import { PaintStatusContents } from './PaintStatusBar';
import { EditorStatus } from './EditorStatus';
import type { ViewportPort } from './viewport-types';
import type { EditorStatusPort } from './editor-status-types';

function mount(port: ViewportPort, status: EditorStatusPort) {
  const container = document.querySelector('footer[data-paint-shell="status"]');
  if (!container || container.hasAttribute('data-paint-react')) return;
  const focused = container.contains(document.activeElement) ? document.activeElement?.id : null;
  const store = createStore(() => port.getState());
  const unsubscribe = port.subscribe((state) => store.setState(state));
  const root = createRoot(container);
  container.setAttribute('data-paint-react', '');
  flushSync(() =>
    root.render(
      <PaintStatusContents
        status={<EditorStatus id="status" port={status} />}
        dimensions={<EditorStatus id="dimensions" port={status} />}
        controls={<ViewportControls port={port} store={store} />}
      />,
    ),
  );
  port.claimReact?.();
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installViewportControls() {
  return connectPaintPorts<{ viewport: ViewportPort; status: EditorStatusPort }>(
    document,
    window,
    { viewport: 'viewport-port', status: 'editor-status' },
    ({ viewport, status }) => mount(viewport, status),
  );
}
