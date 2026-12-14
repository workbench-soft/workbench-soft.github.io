import { requestPaintView } from './paint-port-registry.js';
import type { DropMode } from './file-drop-policy.js';

function nativeDropChoice(count: number, complete: (mode: DropMode | null) => void) {
  const trigger = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.dataset.paintModal = '';
  dialog.setAttribute('aria-labelledby', 'paint-drop-title');
  dialog.setAttribute('aria-describedby', 'paint-drop-description');
  const title = document.createElement('h2');
  title.id = 'paint-drop-title';
  title.textContent = count > 1 ? 'Import dropped images' : 'Import dropped image';
  const description = document.createElement('p');
  description.id = 'paint-drop-description';
  description.className = 'guide';
  description.textContent =
    'Add to the current artwork or replace it. Undo restores the previous artwork.' +
    (count > 1 ? ' When replacing, the first image sets the canvas and the rest become layers.' : '');
  const actions = document.createElement('div');
  actions.className = 'dialog-actions';
  let choice: DropMode | null = null;
  function button(label: string, mode: DropMode | null) {
    const control = document.createElement('button');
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
      const target =
        trigger instanceof HTMLElement && trigger.isConnected && trigger !== document.body
          ? trigger
          : document.getElementById('stage');
      target?.focus({ preventScroll: true });
      complete(choice);
    },
    { once: true },
  );
  document.body.append(dialog);
  dialog.showModal();
}

export function requestDropMode(count: number): Promise<DropMode | null> {
  return new Promise((complete) => {
    if (!requestPaintView(document, 'drop-image', { count, complete })) nativeDropChoice(count, complete);
  });
}
