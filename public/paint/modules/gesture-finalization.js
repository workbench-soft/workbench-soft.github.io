// Generated from src/paint/engine/gesture-finalization.ts. Do not edit directly.
export function finishDrawingGesture(gesture, cancel, selection, ports) {
  if (selection) {
    if (!cancel) ports.applySelection(gesture);
    else ports.renderOverlay();
  } else if (cancel) {
    if (gesture.documentBefore === undefined) throw new Error('Drawing requires an original document.');
    ports.restore(gesture.documentBefore);
  } else {
    if (gesture.documentBefore === undefined) throw new Error('Drawing requires an original document.');
    ports.remember(gesture.documentBefore);
    ports.renderLayers();
    ports.publish(gesture);
  }
  ports.clearLayer();
  ports.renderOverlay();
  ports.resizeViewport();
}
export function changedSelectionBounds(before, after) {
  return before.x !== after.x || before.y !== after.y || before.w !== after.w || before.h !== after.h;
}
