import { registerPaintPort } from '../engine/paint-port-registry.js';
import type { openLiquify } from './liquify-local-session.js';

export type LiquifySessionPort = typeof openLiquify;

export function registerLiquifyPort(target: EventTarget, open: LiquifySessionPort) {
  return registerPaintPort(target, 'liquify-session', open);
}
