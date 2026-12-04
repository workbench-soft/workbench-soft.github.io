import type { SharePreview } from '../collaboration/shared-room-types';
import type { ShareSource, ShareSourcePort } from '../collaboration/share-source-types';

type Ports = {
  busy: () => boolean;
  local: () => boolean;
  revision: () => unknown;
  settle: () => void;
  summary: () => Omit<SharePreview, 'id'>;
  capture: () => ShareSource;
  id: () => string;
  hold?: (recovery?: boolean) => () => void;
  captureCurrent?: () => ShareSource;
};

// Previewing never reads or uploads pixel buffers. Capture consumes the exact
// consented revision once, so a changed project requires a fresh confirmation.
export function createShareSource(ports: Ports): ShareSourcePort {
  let preview: { id: string; revision: unknown } | null = null;
  return {
    ...(ports.hold ? { hold: ports.hold } : {}),
    ...(ports.captureCurrent ? { captureCurrent: ports.captureCurrent } : {}),
    preview() {
      preview = null;
      if (!ports.busy() && ports.local()) ports.settle();
      const summary = ports.summary();
      const id = ports.id();
      const reason = ports.busy() || !ports.local() ? 'busy' : summary.reason;
      if (!reason) preview = { id, revision: ports.revision() };
      return { ...summary, id, ...(reason ? { reason } : {}) };
    },
    capture(id) {
      const consented = preview;
      preview = null;
      if (
        !consented ||
        consented.id !== id ||
        consented.revision !== ports.revision() ||
        ports.busy() ||
        !ports.local()
      )
        throw Object.assign(new Error('The artwork changed. Review it again before sharing.'), { code: 'changed' });
      const source = ports.capture();
      if (consented.revision !== ports.revision())
        throw Object.assign(new Error('The artwork changed during capture.'), { code: 'changed' });
      return source;
    },
  };
}
