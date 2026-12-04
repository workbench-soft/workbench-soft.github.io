// Generated from src/paint/engine/document-lifecycle.ts. Do not edit directly.
export function resizeDocumentSurfaces(surfaces, width, height) {
  for (const canvas of surfaces) {
    canvas.width = width;
    canvas.height = height;
  }
}

export function restoreDocument(state, ports) {
  const size = ports.size();
  const sizeChanged = size.width !== state.width || size.height !== state.height;
  if (sizeChanged) {
    ports.resize(state.width, state.height);
    ports.clearSelection();
  }
  ports.clearPickedObject();
  ports.restoreRevision(state.revision);
  ports.replaceLayers(state.layers.slice());
  for (const item of state.layers) {
    if (item.text) ports.restoreTextBounds(item);
  }
  ports.activate(state.activeId);
  ports.resetClone();
  ports.updateGuide();
  ports.renderDocument();
  ports.renderLayers();
  ports.refreshTransform();
  ports.renderOverlay();
  if (sizeChanged) ports.fit();
  ports.refreshDirtyState();
}

export function resetDocument(width, height, ports) {
  ports.resetRecovery();
  ports.resetRevision();
  ports.resize(width, height);
  ports.resetOpacity();
  ports.createBackground();
  ports.clearSelection();
  ports.resetClone();
  ports.updateGuide();
  ports.resetHistory();
  ports.refreshHistory();
  ports.markSaved();
  ports.renderDocument();
  ports.renderLayers();
  ports.renderOverlay();
  ports.fit();
}
