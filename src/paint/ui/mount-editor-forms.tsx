import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { EditorFormDialog } from './EditorFormDialog';

export function installEditorForms() {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(<EditorFormDialog />));
  function dispose(event: PageTransitionEvent) {
    if (event.persisted) return;
    window.removeEventListener('pagehide', dispose);
    root.unmount();
    host.remove();
  }
  window.addEventListener('pagehide', dispose);
}
