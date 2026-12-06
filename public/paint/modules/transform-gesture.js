// Generated from src/paint/engine/transform-gesture.ts. Do not edit directly.
export function createTransformGesture(layer, bounds, input) {
  return {
    kind: 'transform',
    layerId: layer.id,
    sourceCanvas: layer.canvas,
    original: bounds,
    bounds,
    angle: 0,
    changed: false,
    ...input,
  };
}
