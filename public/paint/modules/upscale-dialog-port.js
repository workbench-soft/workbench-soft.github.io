// Keep modal state independent of the native or React presentation.
export function createUpscaleDialogPort(native) {
  let view = null;
  let opened = false;
  return {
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
    publish(target, cancel, actions, modelView, feedback, settings, result) {
      const register = (show) => {
        if (view || native.open) return false;
        view = show;
        return true;
      };
      target.addEventListener('paint:request-upscale-dialog', (event) =>
        event.detail?.({ register, cancel, actions, modelView, feedback, settings, result }),
      );
      target.dispatchEvent(new Event('paint:upscale-dialog-ready'));
    },
  };
}
