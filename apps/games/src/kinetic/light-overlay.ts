import type { EditorState } from './state.ts';
import { traceLight } from '../shared/machine-light-trace.ts';

/**
 * G10 beams over the scene, from the same trace the physics runs. The sun
 * shines while editing too, so a player can aim the optics before a run.
 */
export function paintLightOverlay(s: Pick<EditorState, 'g' | 'scale' | 'current' | 'signals'>) {
  const parts = [...s.current.values()];
  const trace = traceLight(parts, (p, light) =>
    light.mode === 'sun'
      ? true
      : light.mode === 'torch'
        ? !!p.switchOn
        : s.signals.has(p.id) && (light.mode !== 'lamp' || p.switchOn !== false),
  );
  if (!trace.beams.length) return;
  const g = s.g;
  g.save();
  g.lineCap = 'round';
  for (const [width, color] of [
    [7, 'rgba(255, 214, 90, 0.25)'],
    [2, '#fff3b0'],
  ] as const) {
    g.lineWidth = width / s.scale;
    for (const beam of trace.beams) {
      g.strokeStyle = beam.focused && width === 2 ? '#ffffff' : color;
      g.beginPath();
      g.moveTo(beam.x1, beam.y1);
      g.lineTo(beam.x2, beam.y2);
      g.stroke();
    }
  }
  g.restore();
}
