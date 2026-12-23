import { getPaintPort, requestPaintView } from './paint-port-registry.js';
import type { ModalPresencePort } from '../ui/modal-presence-types.js';
import type { DropMode } from './file-drop-policy.js';

function nativeDropChoice(ownerDocument: Document, count: number, complete: (mode: DropMode | null) => void) {
  const view = ownerDocument.defaultView;
  const trigger = ownerDocument.activeElement;
  const dialog = ownerDocument.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'paint-drop-title');
  dialog.setAttribute('aria-describedby', 'paint-drop-description');
  const title = ownerDocument.createElement('h2');
  title.id = 'paint-drop-title';
  title.textContent = count > 1 ? 'Import dropped images' : 'Import dropped image';
  const description = ownerDocument.createElement('p');
  description.id = 'paint-drop-description';
  description.className = 'guide';
  description.textContent =
    'Add to the current artwork or replace it. Undo restores the previous artwork.' +
    (count > 1 ? ' When replacing, the first image sets the canvas and the rest become layers.' : '');
  const actions = ownerDocument.createElement('div');
  actions.className = 'dialog-actions';
  const leave = getPaintPort<ModalPresencePort>(ownerDocument, 'modal-presence')?.enter();
  let choice: DropMode | null = null;
  function button(label: string, mode: DropMode | null) {
    const control = ownerDocument.createElement('button');
    control.type = 'button';
    control.textContent = label;
    if (mode === 'layer') control.className = 'primary';
    control.addEventListener('click', () => {
      choice = mode;
      dialog.close();
    });
    actions.append(control);
  }
  button('Cancel', null);
  button('Replace all', 'replace');
  button(count > 1 ? 'New layers' : 'New layer', 'layer');
  dialog.append(title, description, actions);
  dialog.addEventListener(
    'close',
    () => {
      dialog.remove();
      leave?.();
      const target =
        view && trigger instanceof view.HTMLElement && trigger.isConnected && trigger !== ownerDocument.body
          ? trigger
          : ownerDocument.getElementById('stage');
      target?.focus({ preventScroll: true });
      complete(choice);
    },
    { once: true },
  );
  ownerDocument.body.append(dialog);
  dialog.showModal();
}

export function requestDropMode(count: number, ownerDocument: Document): Promise<DropMode | null> {
  return new Promise((complete) => {
    if (!requestPaintView(ownerDocument, 'drop-image', { count, complete })) {
      nativeDropChoice(ownerDocument, count, complete);
    }
  });
}
