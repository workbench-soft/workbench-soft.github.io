type WheelInput = Pick<WheelEvent, 'deltaMode' | 'deltaX' | 'deltaY' | 'ctrlKey' | 'metaKey' | 'shiftKey'>;
type WheelState = { lastAt: number; axis: 'pan' | 'zoom' };
type Options = { viewportHeight: number; mode: string; zoom: number };

export function planWheelNavigation(event: WheelInput, now: number, state: WheelState, options: Options) {
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? options.viewportHeight : 1;
  const dx = event.deltaX * unit,
    dy = event.deltaY * unit;
  const modified = event.ctrlKey || event.metaKey;
  const axis = now - state.lastAt > 180 ? (Math.abs(dx) > Math.abs(dy) ? 'pan' : 'zoom') : state.axis;
  const nextState = { lastAt: now, axis };
  if (!modified && (options.mode === 'pan' || event.shiftKey || axis === 'pan')) {
    return {
      state: nextState,
      action: { kind: 'pan' as const, x: -(event.shiftKey ? dx || dy : dx), y: -(event.shiftKey ? 0 : dy) },
    };
  }
  const delta = Math.max(-240, Math.min(240, dy));
  const sensitivity = modified ? 0.004 : 0.002;
  return { state: nextState, action: { kind: 'zoom' as const, zoom: options.zoom * Math.exp(-delta * sensitivity) } };
}
