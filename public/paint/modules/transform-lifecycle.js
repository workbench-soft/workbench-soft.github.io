// Generated from src/paint/engine/transform-lifecycle.ts. Do not edit directly.
export function finishLayerTransform(gesture, cancel, ports) {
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

export function shouldStartTransform(gesture, point, zoom) {
  return Boolean(
    gesture.documentBefore ||
      gesture.keyboard ||
      Math.hypot(point.x - gesture.start.x, point.y - gesture.start.y) * zoom >= 2,
  );
}
