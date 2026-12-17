// Generated from src/paint/engine/native-export-view.ts. Do not edit directly.
import { rasterLimitText } from './raster-limits.js';
import { validExportSize } from './export-image.js';
import { bindExportFields } from './export-fields.js';
export function createNativeExportView($, image, job, maxPixels) {
  const dialog = $('exportDialog');
  const confirm = $('exportConfirm');
  const error = $('exportError');
  const fields = bindExportFields($, image, dialog);
  const cancelButton = $('exportCancel');
  const form = $('exportForm');
  const events = new AbortController();
  let nativeToken = null;
  function resetNative() {
    nativeToken = null;
    job.cancel();
    confirm.disabled = false;
    dialog.removeAttribute('aria-busy');
  }
  function cancel() {
    resetNative();
    dialog.close();
  }
  cancelButton.onclick = cancel;
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      cancel();
    },
    { signal: events.signal },
  );
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (nativeToken || !dialog.open) return;
    const options = fields.read();
    error.textContent = '';
    if (!validExportSize(options.w, options.h, maxPixels)) {
      error.textContent = 'Choose up to ' + rasterLimitText(maxPixels).replace(' px ', ' pixels ') + '.';
      $('exportWidth').focus();
      return;
    }
    const token = Symbol();
    nativeToken = token;
    confirm.disabled = true;
    dialog.setAttribute('aria-busy', 'true');
    const result = await job.submit($('exportName').value, options);
    if (nativeToken !== token) return;
    if (result.status === 'saved') dialog.close();
    else if (result.status === 'error') error.textContent = result.message;
    resetNative();
  };
  return {
    isOpen: () => dialog.open,
    open() {
      fields.reset();
      error.textContent = '';
      dialog.showModal();
    },
    dispose() {
      if (dialog.open) cancel();
      events.abort();
      cancelButton.onclick = null;
      form.onsubmit = null;
      fields.dispose();
    },
  };
}
