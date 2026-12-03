import { onPaintPageExit } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { EditorFormDialog } from './EditorFormDialog';

export function installEditorForms() {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(<EditorFormDialog />));
  onPaintPageExit(window, () => {
    root.unmount();
    host.remove();
  });
}
