import { registerPaintPort } from './paint-port-registry.js';
import { createNativeExportView } from './native-export-view.js';
import { createExportJob } from './export-job.js';
import type { EditorElementLookup } from '../editor/dom-elements.js';
import type { ExportRequest, RegisterExportView } from '../ui/export-types';

type Ports = Omit<Parameters<typeof createExportJob>[0], 'image'> & {
  $: EditorElementLookup;
  image: HTMLCanvasElement;
  busy: () => boolean;
  beforeOpen: () => void;
  eventTarget?: EventTarget | null;
};
type Show = Parameters<RegisterExportView>[0];

export function createExportController({
  $,
  image,
  makeCanvas,
  maxPixels,
  busy,
  beforeOpen,
  say,
  saveBlob,
  loadRgbaPng,
  eventTarget = null,
}: Ports) {
  const job = createExportJob({ image, makeCanvas, maxPixels, say, saveBlob, loadRgbaPng });
  let native = $('exportDialog') ? createNativeExportView($, image, job, maxPixels) : null;
  let waitingForView = !native && Boolean(eventTarget);
  let pendingOpen = false;
  let view: Show | null = null;
  let request: ExportRequest | null = null;
  const isOpen = () => Boolean(request) || Boolean(native?.isOpen());

  function open() {
    if (busy() || job.isBusy() || isOpen()) return;
    if (!view && !native) {
      if (waitingForView) pendingOpen = true;
      return;
    }
    beforeOpen();
    if (view) {
      const current: ExportRequest = {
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
    native!.open();
  }

  if (eventTarget) {
    registerPaintPort(eventTarget, 'export-view', (show: Show) => {
      native?.dispose();
      native = null;
      view = show;
      waitingForView = false;
      if (pendingOpen) {
        pendingOpen = false;
        open();
      }
      return () => {
        if (view !== show) return;
        request?.close();
        view = null;
      };
    });
  }
  return { open, isOpen, isBusy: job.isBusy };
}
