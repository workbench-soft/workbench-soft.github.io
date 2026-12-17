import { registerPaintPort } from '../engine/paint-port-registry.js';
import type { openLocalLiquify } from './liquify-local-session.js';

export type LiquifySessionPort = typeof openLocalLiquify;

export function registerLiquifyPort(target: EventTarget, open: LiquifySessionPort) {
  return registerPaintPort(target, 'liquify-session', open);
}
