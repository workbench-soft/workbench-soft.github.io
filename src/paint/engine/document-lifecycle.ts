type Size = { width: number; height: number };
type State<L> = Size & { revision: symbol; layers: readonly L[]; activeId: number };
type ViewPorts = {
  resize(width: number, height: number): void;
  clearSelection(): void;
  resetClone(): void;
  updateGuide(): void;
  renderDocument(): void;
  renderLayers(): void;
  renderOverlay(): void;
  fit(): void;
};
type RestorePorts<L> = ViewPorts & {
  size(): Size;
  clearPickedObject(): void;
  restoreRevision(revision: symbol): void;
  replaceLayers(layers: L[]): void;
  restoreTextBounds(layer: L): void;
  activate(id: number): void;
  refreshTransform(): void;
  refreshDirtyState(): void;
};
type ResetPorts = ViewPorts & {
  resetRecovery(): void;
  resetRevision(): void;
  resetOpacity(): void;
  createBackground(): void;
  resetHistory(): void;
  refreshHistory(): void;
  markSaved(): void;
};

export function resizeDocumentSurfaces(surfaces: readonly Size[], width: number, height: number) {
  for (const canvas of surfaces) {
    canvas.width = width;
    canvas.height = height;
  }
}

export function restoreDocument<L extends { text?: unknown }>(state: State<L>, ports: RestorePorts<L>) {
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

export function resetDocument(width: number, height: number, ports: ResetPorts) {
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
