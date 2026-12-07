import { registerPaintPort } from './paint-port-registry.js';
import type { UpscaleDialogPort } from '../ui/upscale-dialog-types';

type NativeDialog = Pick<HTMLDialogElement, 'open' | 'showModal' | 'close'>;
type Show = Parameters<UpscaleDialogPort['register']>[0];

// Keep modal state independent of the native or React presentation.
export function createUpscaleDialogPort(native: NativeDialog | null) {
  let view: Show | null = null;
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
    publish(
      target: EventTarget,
      cancel: UpscaleDialogPort['cancel'],
      actions: UpscaleDialogPort['actions'],
      modelView: UpscaleDialogPort['modelView'],
      feedback: UpscaleDialogPort['feedback'],
      settings: UpscaleDialogPort['settings'],
      result: UpscaleDialogPort['result'],
      releaseNative = () => {},
    ) {
      const register = (show: Show) => {
        if (view || native?.open) return false;
        view = show;
        releaseNative();
        native = null;
        if (opened) queueMicrotask(() => opened && view!(true));
        return true;
      };
      registerPaintPort(target, 'upscale-dialog', { register, cancel, actions, modelView, feedback, settings, result });
    },
  };
}
