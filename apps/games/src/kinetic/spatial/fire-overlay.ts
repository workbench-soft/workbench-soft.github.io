import type { Camera } from 'three';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { add, turn, type V3 } from '../../shared/machine-tunnel-frame.ts';
import { PARTS } from '../../shared/machine.ts';
import { flamePoint } from '../fire-overlay.ts';
import { flicker, paintBurn, paintPuff, PUFF_MS } from '../fire-paint.ts';
import { burningFor, livePuffs, runMark } from '../run-marks.ts';
import type { EditorState } from '../state.ts';
import { pulseProjection } from './feedback-pulses.ts';

/** G01 flames, soot and blast clouds at their true depth, with the drawings of the 2D view. */
export function paintSpatialFire(
  s: EditorState,
  camera: Camera,
  hidden: ReadonlySet<string>,
  now: number,
  still: boolean,
) {
  const { g } = s;
  const project = pulseProjection(camera, s);
  for (const part of s.current.values()) {
    const mark = runMark(s, part.id);
    if ((mark !== 'burning' && mark !== 'spent') || hidden.has(part.id)) continue;
    const [x, y, size] = flamePoint(part, burningFor(s, part.id, now));
    const centre: V3 = [part.x, part.y, part.z ?? 0];
    const [fx, fy, fz] = add(centre, turn(part.q ?? quatFromAngle(part.a), [x, y, 0]));
    const at = project({ x: fx, y: fy, z: fz }, 1);
    const root = project({ x: centre[0], y: centre[1], z: centre[2] }, 1);
    if (!at || !root) continue;
    g.save();
    g.translate(at.x, at.y);
    g.scale(at.r, at.r);
    // Exhaust leaves along the rocket; every other flame rises.
    if (PARTS[part.kind].fire?.role === 'rocket') g.rotate(Math.atan2(at.y - root.y, at.x - root.x) - Math.PI / 2);
    paintBurn(g, mark, size, still ? 1 : flicker(now, part));
    g.restore();
  }
  const puffs = livePuffs(s, now, PUFF_MS);
  for (const puff of puffs) {
    const at = project({ x: puff.x, y: puff.y, z: puff.z ?? 0 }, puff.r);
    if (at) paintPuff(g, at, (now - puff.at) / PUFF_MS, still);
  }
  return puffs.length > 0;
}
