import type { Camera } from 'three';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { add, turn } from '../../shared/machine-tunnel-frame.ts';
import { breathOf } from '../air-overlay.ts';
import type { EditorState } from '../state.ts';
import { pulseProjection } from './feedback-pulses.ts';

/** G09 steam, puffs and the glow of a warm balloon, blown along the turned part at its true depth. */
export function paintSpatialAir(
  s: EditorState,
  camera: Camera,
  hidden: ReadonlySet<string>,
  now: number,
  still: boolean,
) {
  const { g } = s;
  const project = pulseProjection(camera, s);
  g.save();
  for (const part of s.current.values()) {
    const breath = hidden.has(part.id) ? undefined : breathOf(s, part, now, still);
    if (!breath) continue;
    g.globalAlpha = breath.alpha;
    g.fillStyle = breath.color;
    for (const wisp of breath.wisps) {
      const [x, y, z] = add([part.x, part.y, part.z ?? 0], turn(part.q ?? quatFromAngle(part.a), [wisp.x, wisp.y, 0]));
      const at = project({ x, y, z }, wisp.r);
      if (!at) continue;
      g.beginPath();
      g.arc(at.x, at.y, at.r, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
