import type { Camera } from 'three';
import { loadRapier, rapierLoaded, rapierLoaderSet } from '../../shared/spatial/rapier-load.ts';
import { traceSpatialScene } from '../../shared/spatial/spatial-light-scene.ts';
import { editorLit } from '../light-overlay.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';

/**
 * G10 beams over the spatial scene, from the same Rapier ray casts the run
 * makes. Drawn in screen pixels with the colours of the planar beam layer.
 */
export function paintSpatialBeams(s: EditorState, camera: Camera) {
  if (!rapierLoaded()) {
    if (rapierLoaderSet())
      void loadRapier().then(
        () => s.invalidate(),
        () => {},
      );
    return;
  }
  const trace = traceSpatialScene([...s.current.values()], editorLit(s));
  if (!trace?.beams.length) return;
  const g = s.g;
  g.save();
  g.lineCap = 'round';
  for (const [width, color] of [
    [7, 'rgba(255, 214, 90, 0.25)'],
    [2, '#fff3b0'],
  ] as const) {
    g.lineWidth = width;
    for (const { from, to, focused } of trace.beams) {
      const a = toScreen(camera, [from.x, from.y, from.z], s.width, s.height);
      const b = toScreen(camera, [to.x, to.y, to.z], s.width, s.height);
      if (!a.visible && !b.visible) continue;
      g.strokeStyle = focused && width === 2 ? '#ffffff' : color;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
  }
  g.restore();
}
