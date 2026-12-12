import { PARTS, type Part } from '../shared/machine.ts';
import { circuitLabel } from '../shared/machine-circuit-label.ts';

/**
 * The 3D view keeps the same circuit marks as the 2D view (AND, SR, CLK…), painted on the
 * projected overlay so they line up with the GPU part and stay readable at every quality tier.
 */
export function paintAcceleratedLabel(g: CanvasRenderingContext2D, part: Part) {
  const spec = PARTS[part.kind];
  const label = circuitLabel(spec.signal, spec.countTarget);
  if (!label) return;
  g.save();
  g.translate(part.x, part.y);
  g.rotate(part.a);
  paintCircuitLabel(g, label);
  g.restore();
}

/** Shared high-contrast circuit mark; the opaque outline is independent of the part tint. */
export function paintCircuitLabel(g: CanvasRenderingContext2D, label: string) {
  g.save();
  g.font = 'bold 13px system-ui';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.strokeStyle = '#0c1420';
  g.strokeText(label, 0, 0);
  g.fillStyle = '#f4f8ff';
  g.fillText(label, 0, 0);
  g.restore();
}
