// Generated from src/paint/engine/shared-editor-attachment.ts. Do not edit directly.
export function attachSharedEditor(ports, state, document, commands) {
  if (state.current || ports.busy() || ports.canAttach?.() === false)
    throw new Error('Finish the current edit before joining a shared project.');
  return attachPreparedSharedEditor(ports, state, ports.prepare(document), commands);
}
export function attachPreparedSharedEditor(ports, state, prepared, commands) {
  if (state.current || ports.busy() || ports.canAttach?.() === false)
    throw new Error('Finish the current edit before joining a shared project.');
  const current = { local: ports.capture(), commands };
  state.current = current;
  try {
    ports.enter(prepared);
    ports.refresh();
  } catch (error) {
    state.current = null;
    ports.restore(current.local);
    throw error;
  }
  function replacePrepared(document) {
    if (state.current !== current || ports.busy() || !ports.replaceDocument)
      throw new Error('The editor cannot replace the shared document now.');
    ports.replaceDocument(document);
  }
  return {
    replacePrepared,
    replaceDocument(document) {
      if (state.current !== current || ports.busy() || !ports.replaceDocument)
        throw new Error('The editor cannot replace the shared document now.');
      replacePrepared(ports.prepare(document));
    },
    cancelGesture() {
      if (state.current === current) ports.cancel();
    },
    apply(updates) {
      if (state.current !== current) throw new Error('Shared editor attachment has ended.');
      if (ports.busy()) throw new Error('Wait for the current gesture before projecting shared changes.');
      ports.apply(updates);
    },
    updateLayers(layers) {
      if (state.current !== current) throw new Error('Shared editor attachment has ended.');
      if (ports.busy()) throw new Error('Wait for the current gesture before projecting shared layers.');
      if (!ports.updateLayers) throw new Error('Shared layer metadata is unavailable.');
      ports.updateLayers(layers);
    },
    cancelRestrictedGesture(layers) {
      if (state.current === current) ports.cancelRestrictedGesture?.(layers);
    },
    refresh() {
      if (state.current === current) ports.refresh();
    },
    detach() {
      if (state.current !== current) return;
      try {
        ports.cancel();
      } finally {
        state.current = null;
        ports.restore(current.local);
        ports.refresh();
      }
    },
  };
}
