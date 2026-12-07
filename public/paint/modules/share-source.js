// Generated from src/paint/engine/share-source.ts. Do not edit directly.
export function createShareSource(ports) {
  let preview = null;
  return {
    ...(ports.hold ? { hold: ports.hold } : {}),
    ...(ports.captureCurrent ? { captureCurrent: ports.captureCurrent } : {}),
    preview(version) {
      preview = null;
      if (!ports.busy() && ports.local()) ports.settle();
      const summary = ports.summary(version);
      const id = ports.id();
      const reason = ports.busy() || !ports.local() ? 'busy' : summary.reason;
      if (!reason) preview = { id, revision: ports.revision(), version };
      return { ...summary, id, ...(reason ? { reason } : {}) };
    },
    capture(id, version) {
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
