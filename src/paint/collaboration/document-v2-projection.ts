import { fastDocumentV2Projection } from './document-v2-projection-fast';
import { replayDocumentV2, type ReadDocumentV2Asset } from './document-v2-replay';
import type { DocumentV2Snapshot } from './document-v2-read';
import type { SharedCanvasDocument, SharedEditorLease } from './editor-port';

export function createDocumentV2Projection(options: {
  snapshot: DocumentV2Snapshot;
  document: SharedCanvasDocument;
  lease: SharedEditorLease;
  busy: () => boolean;
  readAsset: ReadDocumentV2Asset;
  ensureAssets: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  changed: () => void;
  failed: (error: unknown) => void;
}) {
  let snapshot = options.snapshot,
    document = options.document;
  let queued: DocumentV2Snapshot | undefined,
    running = false,
    disposed = false,
    frozen = false;
  let controller: AbortController | undefined;
  const flush = () => {
    if (disposed || frozen || running || options.busy() || !queued) return;
    const next = queued;
    queued = undefined;
    const quick = fastDocumentV2Projection(snapshot, document, next);
    if (quick) {
      try {
        if (quick.updates.length) options.lease.apply(quick.updates);
        if (JSON.stringify(snapshot.layers) !== JSON.stringify(next.layers)) options.lease.updateLayers!(quick.layers);
        snapshot = next;
        document = quick.document;
        options.changed();
      } catch (error) {
        options.failed(error);
      }
      return;
    }
    running = true;
    const active = (controller = new AbortController());
    options.changed();
    void options
      .ensureAssets(next, active.signal)
      .then(() => replayDocumentV2(next, options.readAsset, active.signal))
      .then((prepared) => {
        if (disposed || frozen || active.signal.aborted) return;
        if (options.busy()) {
          queued ??= next;
          return;
        }
        options.lease.replaceDocument!(prepared);
        snapshot = next;
        document = prepared;
      })
      .catch((error) => {
        if (!active.signal.aborted && !disposed) options.failed(error);
      })
      .finally(() => {
        running = false;
        options.changed();
        flush();
      });
  };
  return {
    flush,
    pending: () => running || !!queued,
    queue(next: DocumentV2Snapshot) {
      if (disposed || frozen) return;
      queued = next;
      controller?.abort();
      flush();
    },
    freeze() {
      frozen = true;
      queued = undefined;
      controller?.abort();
    },
    async recover(next: DocumentV2Snapshot) {
      if (disposed) return;
      frozen = true;
      queued = undefined;
      controller?.abort();
      const active = (controller = new AbortController());
      await options.ensureAssets(next, active.signal);
      const prepared = await replayDocumentV2(next, options.readAsset, active.signal);
      if (disposed || active.signal.aborted) return;
      options.lease.cancelGesture!();
      options.lease.replaceDocument!(prepared);
      snapshot = next;
      document = prepared;
      options.changed();
    },
    dispose() {
      disposed = true;
      queued = undefined;
      controller?.abort();
    },
  };
}
