import { registerPaintPort } from './paint-port-registry.js';
import { showInpaintPopover } from './inpaint-popover.js';

export function createInpaintDialogPort(native, title) {
  const document = native.ownerDocument;
  let view = null;
  let state = null;
  function show(next) {
    if (!view) {
      if (next.mode === 'floating') showInpaintPopover(native, title, next.anchor);
      else native.showModal();
      return;
    }
    if (state) return;
    state = next;
    view(state);
  }
  return {
    isReactOwned: () => view !== null,
    get open() {
      return view ? state !== null : native.open;
    },
    contains(target) {
      return view
        ? Boolean(document.getElementById('aiDialog')?.contains(target))
        : native.contains(target);
    },
    showModal() {
      show({ mode: 'modal' });
    },
    showFloating(anchor) {
      show({ mode: 'floating', anchor });
    },
    close() {
      if (!view) return native.close();
      if (!state) return;
      state = null;
      view(null);
    },
    publish(target, actions, formState, releaseNative = () => {}) {
      const register = (show) => {
        if (view || native.open) return false;
        view = show;
        releaseNative();
        native = null;
        title = null;
        return true;
      };
      registerPaintPort(target, 'inpaint-dialog', { register, actions, formState, cancel: actions.cancel });
    },
  };
}
