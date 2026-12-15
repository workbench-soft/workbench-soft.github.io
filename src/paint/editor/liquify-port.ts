import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { openLocalLiquify } from './liquify-local-session.js';

export type LiquifySessionPort = typeof openLocalLiquify;

export function initializeLiquifyPort(target: EventTarget = document) {
  return registerPaintPort(target, 'liquify-session', openLocalLiquify);
}
