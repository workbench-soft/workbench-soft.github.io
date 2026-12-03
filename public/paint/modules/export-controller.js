import { validExportSize, exportFilename, encodeExport } from './export-image.js';
import { bindExportFields } from './export-fields.js';

export function createExportController({ $, image, makeCanvas, maxPixels, busy, beforeOpen, say, saveBlob }) {
  const dialog = $('exportDialog');
  const confirm = $('exportConfirm');
  const error = $('exportError');
  const fields = bindExportFields($, image, dialog);
  let active = null;
  function open() {
    if (busy() || active || dialog.open) return;
    fields.reset();
    error.textContent = '';
    beforeOpen();
    dialog.showModal();
  }
  function resetJob() {
    active = null;
    confirm.disabled = false;
    dialog.removeAttribute('aria-busy');
  }
  function cancel() {
    resetJob();
    dialog.close();
  }
  $('exportCancel').onclick = cancel;
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    cancel();
  });
  $('exportForm').onsubmit = async (event) => {
    event.preventDefault();
    if (active || !dialog.open) return;
    const options = fields.read();
    const { w, h, mime } = options;
    error.textContent = '';
    if (!validExportSize(w, h, maxPixels)) {
      error.textContent = 'Choose up to 8 megapixels and 8192 pixels per side.';
      $('exportWidth').focus();
      return;
    }
    const job = Symbol();
    active = job;
    confirm.disabled = true;
    dialog.setAttribute('aria-busy', 'true');
    try {
      const name = exportFilename($('exportName').value, mime);
      const blob = await encodeExport(image, options, makeCanvas);
      if (active !== job || !dialog.open) return;
      saveBlob(blob, name);
      dialog.close();
      say('Exported ' + w + ' × ' + h + ' px · ' + name.split('.').at(-1).toUpperCase());
    } catch (err) {
      if (active === job && dialog.open)
        error.textContent = err instanceof Error ? err.message : 'Could not export image.';
    } finally {
      if (active === job) resetJob();
    }
  };
  return { open, isBusy: () => active !== null };
}
