import type { Camera } from 'three';
import { pathFailure } from '../../shared/machine-drawn-path.ts';
import { drawing, drawsPath } from '../drawn-path-draft.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';
import { spatialSession } from './session.ts';

/** Points of the chute being drawn, joined in order; red when the pointer's point can't join them. */
export function paintDrawing(s: EditorState, camera: Camera) {
  if (!drawsPath(s)) return;
  const { points, aim, path } = drawing(s);
  const { ghost } = spatialSession(s);
  const all = (aim ? [...points, aim] : points).map((point) => toScreen(camera, point, s.width, s.height));
  if (!all.length || all.some((point) => !point.visible)) return;
  const refused = all.length > 1 && (!!pathFailure(path) || !!ghost?.reason || !!ghost?.refusal);
  s.g.save();
  s.g.strokeStyle = s.g.fillStyle = refused ? '#f87171' : '#f5d76e';
  s.g.lineWidth = 2;
  s.g.beginPath();
  for (const { x, y } of all) s.g.lineTo(x, y);
  s.g.stroke();
  for (const [i, { x, y }] of all.entries()) {
    s.g.beginPath();
    s.g.arc(x, y, i < points.length ? 6 : 4, 0, Math.PI * 2);
    s.g.fill();
  }
  s.g.restore();
}
