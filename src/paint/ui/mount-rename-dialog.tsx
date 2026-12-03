import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RenameLayerDialog } from './RenameLayerDialog';

export function installRenameDialog() {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(<RenameLayerDialog />));
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    root.unmount();
    host.remove();
  }
  window.addEventListener('pagehide', dispose);
}
