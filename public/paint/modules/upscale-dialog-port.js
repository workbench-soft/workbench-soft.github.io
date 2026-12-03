import { registerPaintPort } from './paint-port-registry.js';

// Keep modal state independent of the native or React presentation.
export function createUpscaleDialogPort(native) {
  let view = null;
  let opened = false;
  return {
    isReactOwned: () => view !== null,
    get open() {
      return view ? opened : native.open;
    },
    showModal() {
      if (!view) return native.showModal();
      if (opened) return;
      opened = true;
      view(true);
    },
    close() {
      if (!view) return native.close();
      if (!opened) return;
      opened = false;
      view(false);
    },
    publish(target, cancel, actions, modelView, feedback, settings, result, releaseNative = () => {}) {
      const register = (show) => {
        if (view || native.open) return false;
        view = show;
        releaseNative();
        native = null;
        return true;
      };
      registerPaintPort(target, 'upscale-dialog', { register, cancel, actions, modelView, feedback, settings, result });
    },
  };
}
