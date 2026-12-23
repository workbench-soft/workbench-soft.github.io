import { inpaint } from './state-inpaint.js';
import { $, optionalElement } from './dom.js';
import { createModuleWorker } from './module-worker.js';
import type { InpaintFormSnapshot } from '../ui/inpaint-dialog-types';
import { createInpaintDialogPort } from '../../../public/paint/modules/inpaint-dialog-port.js';
import { createInpaintFormState, renderNativeInpaintForm } from '../../../public/paint/modules/inpaint-form-state.js';

export function aiStatus(message: string) {
  inpaint.aiFormState.update({ status: message });
}

export async function runLocalInpaint(
  crop: HTMLCanvasElement,
  cropMask: HTMLCanvasElement,
  signal: AbortSignal,
  texture = false,
  blend = 'auto',
): Promise<HTMLCanvasElement> {
  if (signal.aborted) throw new Error('Repair cancelled.');
  const { runRepairWorker }: typeof import('../engine/repair-worker.js') = await import(
    new URL('./modules/repair-worker.js', location.href).href
  );
  if (signal.aborted) throw new Error('Repair cancelled.');
  const w = crop.width,
    h = crop.height;
  const context = crop.getContext('2d'),
    maskContext = cropMask.getContext('2d');
  if (!context || !maskContext) throw new Error('The repair canvas is unavailable.');
  const pixels = context.getImageData(0, 0, w, h).data;
  const coverage = maskContext.getImageData(0, 0, w, h).data;
  const result = await runRepairWorker({ w, h, pixels, coverage, texture, blend }, signal, () =>
    createModuleWorker('inpaint-worker'),
  );
  context.putImageData(new ImageData(result, w, h), 0, 0);
  return crop;
}

export function initializeInpaintState() {
  inpaint.nativeAiDialog = optionalElement('aiDialog', HTMLDialogElement);
  inpaint.nativeAiEvents = new AbortController();
  inpaint.aiDialog = createInpaintDialogPort(inpaint.nativeAiDialog, optionalElement('aiTitle', HTMLElement));
  inpaint.aiRequest = null;
  inpaint.aiFloating = false;
  inpaint.aiStatusRequest = null;
  inpaint.aiFormState = createInpaintFormState((state: InpaintFormSnapshot) => {
    if (inpaint.nativeAiDialog && !inpaint.aiDialog.isReactOwned()) renderNativeInpaintForm($, state);
  });
}
