type Point = { x: number; y: number };
type Gesture<S, I> = { documentBefore?: S; changed?: boolean; returnSourceId?: I | null };
type Ports<S, I> = {
  restore(state: S): void;
  clearMask(): void;
  selectLayer(id: I): void;
  shouldReturnToSmart(): boolean;
  chooseSmart(): void;
  remember(state: S): void;
  renderLayers(): void;
  say(message: string): void;
  refreshBounds(): void;
  renderOverlay(): void;
  resizeViewport(): void;
};

export function finishLayerTransform<S, I>(gesture: Gesture<S, I>, cancel: boolean, ports: Ports<S, I>) {
  const before = gesture.documentBefore;
  if (before) {
    if (cancel || !gesture.changed) ports.restore(before);
    else {
      ports.clearMask();
      if (gesture.returnSourceId != null) {
        ports.selectLayer(gesture.returnSourceId);
        if (ports.shouldReturnToSmart()) ports.chooseSmart();
      }
      ports.remember(before);
      ports.renderLayers();
      ports.say(
        gesture.returnSourceId != null
          ? 'Object moved. Click another object to select it.'
          : 'Layer transformed. Undo restores the previous position.',
      );
    }
    ports.refreshBounds();
  }
  ports.renderOverlay();
  ports.resizeViewport();
}

export function shouldStartTransform(
  gesture: { documentBefore?: unknown; keyboard?: boolean; start: Point },
  point: Point,
  zoom: number,
) {
  return Boolean(
    gesture.documentBefore ||
      gesture.keyboard ||
      Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) * zoom >= 2,
  );
}
