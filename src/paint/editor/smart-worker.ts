import { createModuleWorker } from './module-worker.js';
import type { SmartWorker } from '../engine/smart-selection-session-types.js';

export function createSmartWorker(): SmartWorker {
  const worker = createModuleWorker('smart-selection-worker');
  const adapter: SmartWorker = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    terminate: () => worker.terminate(),
    postMessage: (prompt, transfer = []) => worker.postMessage(prompt, transfer),
  };
  worker.onmessage = (event) => adapter.onmessage?.(event);
  worker.onerror = (event) => adapter.onerror?.(event);
  worker.onmessageerror = () => adapter.onmessageerror?.();
  return adapter;
}
