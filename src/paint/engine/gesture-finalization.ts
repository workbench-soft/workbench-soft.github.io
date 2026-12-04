type Bounds = { x: number; y: number; w: number; h: number };
type Gesture<S> = { documentBefore: S };
type Ports<S, G extends Gesture<S>> = {
  applySelection(gesture: G): void;
  restore(state: S): void;
  remember(state: S): void;
  renderLayers(): void;
  publish(gesture: G): void;
  clearLayer(): void;
  renderOverlay(): void;
  resizeViewport(): void;
};

export function finishDrawingGesture<S, G extends Gesture<S>>(
  gesture: G,
  cancel: boolean,
  selection: boolean,
  ports: Ports<S, G>,
) {
  if (selection) {
    if (!cancel) ports.applySelection(gesture);
    else ports.renderOverlay();
  } else if (cancel) {
    ports.restore(gesture.documentBefore);
  } else {
    ports.remember(gesture.documentBefore);
    ports.renderLayers();
    ports.publish(gesture);
  }
  ports.clearLayer();
  ports.renderOverlay();
  ports.resizeViewport();
}

export function changedSelectionBounds(before: Bounds, after: Bounds) {
  return before.x !== after.x || before.y !== after.y || before.w !== after.w || before.h !== after.h;
}
