import { showInpaintPopover } from './inpaint-popover.js';

export function createInpaintDialogPort(native, title) {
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
    get open() {
      return view ? state !== null : native.open;
    },
    contains(target) {
      return view
        ? Boolean(native.ownerDocument.getElementById('aiDialog')?.contains(target))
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
    publish(target, actions, formState) {
      const register = (show) => {
        if (view || native.open) return false;
        view = show;
        return true;
      };
      target.addEventListener('paint:request-inpaint-dialog', (event) =>
        event.detail?.({ register, actions, formState, cancel: actions.cancel }),
      );
      target.dispatchEvent(new Event('paint:inpaint-dialog-ready'));
    },
  };
}
