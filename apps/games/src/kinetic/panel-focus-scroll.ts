type VerticalBounds = { top: number; bottom: number };

export function panelFocusScroll(
  target: VerticalBounds,
  viewport: VerticalBounds,
  current: number,
  maximum: number,
  clearance = 8,
) {
  // Keep focus clearance only where it fits; the whole control takes priority.
  const spare = viewport.bottom - viewport.top - (target.bottom - target.top);
  const margin = Math.max(0, Math.min(clearance, spare / 2));
  let delta = 0;
  if (target.top < viewport.top + margin) delta = target.top - viewport.top - margin;
  else if (target.bottom > viewport.bottom - margin)
    delta = Math.min(target.bottom - viewport.bottom + margin, target.top - viewport.top - margin);
  return Math.max(0, Math.min(Math.max(0, maximum), current + delta));
}
