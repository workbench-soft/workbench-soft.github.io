import { onPaintPageExit } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { RenameLayerDialog } from './RenameLayerDialog';

export function installRenameDialog() {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() => root.render(<RenameLayerDialog />));
  onPaintPageExit(window, () => {
    root.unmount();
    host.remove();
  });
}
