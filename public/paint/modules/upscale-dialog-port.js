// Generated from src/paint/engine/upscale-dialog-port.ts. Do not edit directly.
import { registerPaintPort } from './paint-port-registry.js';
export function createUpscaleDialogPort(native) {
  let view = null;
  let opened = false;
  return {
    isReactOwned: () => view !== null,
    get open() {
      return native ? native.open : opened;
    },
    showModal() {
      if (native) return native.showModal();
      if (opened) return;
      opened = true;
      view?.(true);
    },
    close() {
      if (native) return native.close();
      if (!opened) return;
      opened = false;
      view?.(false);
    },
    publish(target, cancel, actions, modelView, feedback, settings, result, releaseNative = () => {}) {
      const register = (show) => {
        if (view || native?.open) return false;
        view = show;
        releaseNative();
        native = null;
        if (opened) queueMicrotask(() => opened && view(true));
        return true;
      };
      registerPaintPort(target, 'upscale-dialog', { register, cancel, actions, modelView, feedback, settings, result });
    },
  };
}
