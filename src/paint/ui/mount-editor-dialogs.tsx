import { onPaintPageExit } from './paint-mount-lifecycle';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { EditorFormDialog } from './EditorFormDialog';
import { RenameLayerDialog } from './RenameLayerDialog';
import { DropImageDialog } from './DropImageDialog';

export function installEditorDialogs() {
  if (document.querySelector('[data-paint-dialog-root="editor"]')) return;
  const host = document.createElement('div');
  host.dataset.paintDialogRoot = 'editor';
  document.body.append(host);
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <>
        <EditorFormDialog />
        <RenameLayerDialog />
        <DropImageDialog />
      </>,
    ),
  );
  onPaintPageExit(window, () => {
    root.unmount();
    host.remove();
  });
}
