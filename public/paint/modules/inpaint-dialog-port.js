// Generated from src/paint/engine/inpaint-dialog-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';

const defaultPopoverLoader = () => import(new URL('./modules/inpaint-popover.js', location.href).href);

export function createInpaintDialogPort(native, title, loadPopover = defaultPopoverLoader) {
  let document = native?.ownerDocument;
  let view = null;
  let state = null;
  let popoverRequest = 0;
  let popoverPending = false;
  function show(next) {
    if (!view && native) {
      if (next.mode === 'floating' && title) {
        const request = ++popoverRequest;
        const target = native;
        popoverPending = true;
        void loadPopover()
          .then(({ showInpaintPopover }) => {
            if (request !== popoverRequest || native !== target) return;
            popoverPending = false;
            showInpaintPopover(target, title, next.anchor);
          })
          .catch(() => {
            if (request !== popoverRequest || native !== target) return;
            popoverPending = false;
            target.showModal();
          });
      } else {
        popoverRequest++;
        popoverPending = false;
        native.showModal();
      }
      return;
    }
    if (state) return;
    state = next;
    view?.(state);
  }
  return {
    isReactOwned: () => view !== null,
    get open() {
      return native ? native.open || popoverPending : state !== null;
    },
    contains(target) {
      return native ? native.contains(target) : Boolean(document?.getElementById('aiDialog')?.contains(target));
    },
    showModal() {
      show({ mode: 'modal' });
    },
    showFloating(anchor) {
      show({ mode: 'floating', anchor });
    },
    close() {
      if (native) {
        popoverRequest++;
        popoverPending = false;
        return native.close();
      }
      if (!state) return;
      state = null;
      view?.(null);
    },
    publish(target, actions, formState, releaseNative = () => {}) {
      const register = (show) => {
        if (view || native?.open || popoverPending) return false;
        document ||= target;
        view = show;
        releaseNative();
        native = null;
        title = null;
        if (state) queueMicrotask(() => state && view(state));
        return true;
      };
      registerPaintPort(target, 'inpaint-dialog', { register, actions, formState, cancel: actions.cancel });
    },
  };
}
