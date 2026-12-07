// Generated from src/paint/engine/inpaint-dialog-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
import { showInpaintPopover } from './inpaint-popover.js';
export function createInpaintDialogPort(native, title) {
  let document = native?.ownerDocument;
  let view = null;
  let state = null;
  function show(next) {
    if (!view && native) {
      if (next.mode === 'floating') showInpaintPopover(native, title, next.anchor);
      else native.showModal();
      return;
    }
    if (state) return;
    state = next;
    view?.(state);
  }
  return {
    isReactOwned: () => view !== null,
    get open() {
      return native ? native.open : state !== null;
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
      if (native) return native.close();
      if (!state) return;
      state = null;
      view?.(null);
    },
    publish(target, actions, formState, releaseNative = () => {}) {
      const register = (show) => {
        if (view || native?.open) return false;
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
