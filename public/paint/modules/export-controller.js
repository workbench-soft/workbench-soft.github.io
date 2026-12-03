import { registerPaintPort } from './paint-port-registry.js';
import { validExportSize } from './export-image.js';
import { bindExportFields } from './export-fields.js';
import { createExportJob } from './export-job.js';

export function createExportController({
  $,
  image,
  makeCanvas,
  maxPixels,
  busy,
  beforeOpen,
  say,
  saveBlob,
  eventTarget = /** @type {EventTarget | null} */ (null),
}) {
  const dialog = $('exportDialog');
  const confirm = $('exportConfirm');
  const error = $('exportError');
  const fields = bindExportFields($, image, dialog);
  const job = createExportJob({ image, makeCanvas, maxPixels, say, saveBlob });
  let view = null;
  let request = null;
  let nativeToken = null;
  const isOpen = () => Boolean(request) || dialog.open;

  function open() {
    if (busy() || job.isBusy() || isOpen()) return;
    beforeOpen();
    if (view) {
      const current = {
        width: image.width,
        height: image.height,
        submit: (name, options) =>
          request === current ? job.submit(name, options) : Promise.resolve({ status: 'cancelled' }),
        close() {
          if (request !== current) return;
          job.cancel();
          request = null;
        },
      };
      request = current;
      view(current);
      return;
    }
    fields.reset();
    error.textContent = '';
    dialog.showModal();
  }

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
  $('exportCancel').onclick = cancel;
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    cancel();
  });
  $('exportForm').onsubmit = async (event) => {
    event.preventDefault();
    if (nativeToken || !dialog.open) return;
    const options = fields.read();
    error.textContent = '';
    if (!validExportSize(options.w, options.h, maxPixels)) {
      error.textContent = 'Choose up to 8 megapixels and 8192 pixels per side.';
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

  if (eventTarget) {
    registerPaintPort(eventTarget, 'export-view', (show) => {
      view = show;
      return () => {
        request?.close();
        view = null;
      };
    });
  }
  return { open, isOpen, isBusy: job.isBusy };
}
