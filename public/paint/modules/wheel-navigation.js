// Generated from src/paint/engine/wheel-navigation.ts. Do not edit directly.
export function planWheelNavigation(event, now, state, options) {
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? options.viewportHeight : 1;
  const dx = event.deltaX * unit,
    dy = event.deltaY * unit;
  const modified = event.ctrlKey || event.metaKey;
  const axis = now - state.lastAt > 180 ? (Math.abs(dx) > Math.abs(dy) ? 'pan' : 'zoom') : state.axis;
  const nextState = { lastAt: now, axis };
  if (!modified && (options.mode === 'pan' || event.shiftKey || axis === 'pan')) {
    return {
      state: nextState,
      action: { kind: 'pan', x: -(event.shiftKey ? dx || dy : dx), y: -(event.shiftKey ? 0 : dy) },
    };
  }
  const delta = Math.max(-240, Math.min(240, dy));
  const sensitivity = modified ? 0.004 : 0.002;
  return { state: nextState, action: { kind: 'zoom', zoom: options.zoom * Math.exp(-delta * sensitivity) } };
}
