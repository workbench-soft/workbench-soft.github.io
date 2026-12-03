import { connectPaintPort, onPaintPageExit } from './paint-mount-lifecycle';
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
  if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
  return () => {
    unsubscribe();
    root.unmount();
  };
}

export function installViewportControls() {
  let viewport: ViewportPort | undefined;
  let status: EditorStatusPort | undefined;
  let dispose: (() => void) | undefined;
  function ready() {
    if (viewport && status && !dispose) dispose = mount(viewport, status);
  }
  connectPaintPort<ViewportPort>(document, window, 'viewport-port', (port) => {
    viewport = port;
    ready();
  });
  connectPaintPort<EditorStatusPort>(document, window, 'editor-status', (port) => {
    status = port;
    ready();
  });
  onPaintPageExit(window, () => dispose?.());
}
