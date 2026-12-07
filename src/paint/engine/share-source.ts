import type { SharePreview } from '../collaboration/shared-room-types';
import type { ShareSource } from '../collaboration/share-source-types';

type Ports = {
  busy: () => boolean;
  local: () => boolean;
  revision: () => unknown;
  settle: () => void;
  summary: (version?: 3) => Omit<SharePreview, 'id'>;
  capture: (version?: 3) => ShareSource;
  id: () => string;
  hold?: (recovery?: boolean) => () => void;
  captureCurrent?: () => ShareSource;
};

// Previewing never reads or uploads pixel buffers. Capture consumes the exact
// consented revision once, so a changed project requires a fresh confirmation.
export function createShareSource(ports: Ports) {
  let preview: { id: string; revision: unknown; version?: 3 } | null = null;
  return {
    ...(ports.hold ? { hold: ports.hold } : {}),
    ...(ports.captureCurrent ? { captureCurrent: ports.captureCurrent } : {}),
    preview(version?: 3) {
      preview = null;
      if (!ports.busy() && ports.local()) ports.settle();
      const summary = ports.summary(version);
      const id = ports.id();
      const reason = ports.busy() || !ports.local() ? 'busy' : summary.reason;
      if (!reason) preview = { id, revision: ports.revision(), version };
      return { ...summary, id, ...(reason ? { reason } : {}) };
    },
    capture(id: string, version?: 3) {
      const consented = preview;
      preview = null;
      if (
        !consented ||
        consented.id !== id ||
        consented.version !== version ||
        consented.revision !== ports.revision() ||
        ports.busy() ||
        !ports.local()
      )
        throw Object.assign(new Error('The artwork changed. Review it again before sharing.'), { code: 'changed' });
      const source = ports.capture(version);
      if (consented.revision !== ports.revision())
        throw Object.assign(new Error('The artwork changed during capture.'), { code: 'changed' });
      return source;
    },
  };
}
