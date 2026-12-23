import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';

let open = 0;

export const modalIsOpen = () => open > 0;

function enter() {
  let active = true;
  open++;
  return () => {
    if (active) open--;
    active = false;
  };
}

export function publishModalPresence(target: EventTarget) {
  registerPaintPort(target, 'modal-presence', { enter });
}
