import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { SharedEditorPort } from './editor-port';
import type { ShareSourcePort } from './share-source-types';
import { SharedRoomFailure } from './room-api';

function port<T>(target: EventTarget, name: string, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    let stop = () => {};
    const failed = () => {
      stop();
      cleanup();
      reject(new SharedRoomFailure('preview'));
    };
    const timer = setTimeout(failed, 10_000);
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', failed);
    };
    if (signal?.aborted) {
      failed();
      return;
    }
    signal?.addEventListener('abort', failed, { once: true });
    stop = awaitPaintPort(target, name, (value: T) => {
      cleanup();
      resolve(value);
    });
  });
}
export async function roomEngine(target: EventTarget, signal?: AbortSignal) {
  const [editor, source] = await Promise.all([
    port<SharedEditorPort>(target, 'collaboration-editor', signal),
    port<ShareSourcePort>(target, 'sharing-source', signal),
  ]);
  return { editor, source };
}
