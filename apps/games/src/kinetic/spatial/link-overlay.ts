import type { Camera } from 'three';
import { ropeAnchorPoint } from '../../shared/machine-rope-ends.ts';
import { partDistance } from '../../shared/machine-space.ts';
import type { Link, Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { wireAppearance } from '../wire-highlight.ts';
import { toScreen } from './overlay-2d.ts';
import type { Vec3 } from './types.ts';

const at = (part: Part): Vec3 => [part.x, part.y, part.z ?? 0];

// Illustrative sag only, as in the 2D view: the solver holds the ends, not the cord between them.
function middle(link: Link, a: Part, b: Part, from: Vec3, to: Vec3): Vec3 {
  const slack = link.length ** 2 - partDistance(a, b) ** 2;
  const sag = link.type === 'rope' ? Math.min(80, Math.sqrt(Math.max(0, slack)) / 2) : 0;
  return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag, (from[2] + to[2]) / 2];
}

/** Ropes, springs and wires between their parts; belts and gears have their own overlay. */
export function paintSpatialLinks(s: EditorState, camera: Camera, parts: Part[], hidden: ReadonlySet<string>) {
  const links = s.design.links.filter(({ type }) => !type || type === 'rope' || type === 'wire');
  if (!links.length) return;
  const poses = new Map(parts.map((part) => [part.id, part]));
  const { g, width, height } = s;
  g.save();
  for (const link of links) {
    const a = poses.get(link.from);
    const b = poses.get(link.to);
    if (!a || !b || hidden.has(a.id) || hidden.has(b.id)) continue;
    const rope = link.type === 'rope';
    const [from, to] = rope ? [ropeAnchorPoint(a, b), ropeAnchorPoint(b, a)] : [at(a), at(b)];
    const [p, m, q] = [from, middle(link, a, b, from, to), to].map((v) => toScreen(camera, v, width, height));
    if (!p!.visible || !q!.visible) continue;
    const wire = link.type === 'wire' ? wireAppearance(link, s.selected, s.signals) : undefined;
    g.strokeStyle = wire?.color ?? (rope ? '#e5c38e' : '#b5d7e6');
    g.lineWidth = wire?.width ?? 2;
    g.setLineDash(wire ? [6, 3] : []);
    g.beginPath();
    g.moveTo(p!.x, p!.y);
    g.quadraticCurveTo(m!.x, m!.y, q!.x, q!.y);
    g.stroke();
  }
  g.restore();
}
