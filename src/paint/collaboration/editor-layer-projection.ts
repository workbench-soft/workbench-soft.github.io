import type { SharedLayer } from './layer-metadata';

export function createLayerMetadataProjection(ports: {
  busy: () => boolean;
  apply: (layers: readonly SharedLayer[]) => void;
  restrict: (layers: readonly SharedLayer[]) => void;
  failed: (error: unknown) => void;
}) {
  let pending: readonly SharedLayer[] | null = null;
  let disposed = false;
  let flushing = false;
  const flush = () => {
    if (disposed || flushing || !pending || ports.busy()) return false;
    const layers = pending;
    pending = null;
    flushing = true;
    try {
      ports.apply(layers);
      return true;
    } catch (error) {
      ports.failed(error);
      return false;
    } finally {
      flushing = false;
    }
  };
  return {
    queue(layers: readonly SharedLayer[]) {
      if (disposed) return;
      pending = layers.map((layer) => ({ ...layer }));
      try {
        // Cancellation may synchronously call flush; queue the authoritative
        // properties first so rollback cannot resurrect obsolete layer flags.
        ports.restrict(pending);
        flush();
      } catch (error) {
        ports.failed(error);
      }
    },
    flush,
    dispose() {
      disposed = true;
      pending = null;
    },
  };
}
