import type { Camera } from 'three';
import { pneumaticNetwork } from '../../shared/machine-pneumatic-network.ts';
import { ropeAnchorPoint } from '../../shared/machine-rope-ends.ts';
import { partDistance } from '../../shared/machine-space.ts';
import type { Link, Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { chained, linkStyle } from './link-style.ts';
import { toScreen } from './overlay-2d.ts';
import type { Vec3 } from './types.ts';

const PAINTED = new Set<Link['type']>([undefined, 'rope', 'wire', 'hose']);
const at = (part: Part): Vec3 => [part.x, part.y, part.z ?? 0];

// Illustrative sag only, as in the 2D view, where a chain link is a straight bar: the solver holds the ends, not the cord between them.
function middle(link: Link, a: Part, b: Part, from: Vec3, to: Vec3): Vec3 {
  const slack = link.length ** 2 - partDistance(a, b) ** 2;
  const sag = link.type === 'rope' && !chained(a) ? Math.min(80, Math.sqrt(Math.max(0, slack)) / 2) : 0;
  return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag, (from[2] + to[2]) / 2];
}

/** Ropes, springs, wires and air hoses between their parts; belts and gears have their own overlay. */
export function paintSpatialLinks(s: EditorState, camera: Camera, parts: Part[], hidden: ReadonlySet<string>) {
  const links = s.design.links.filter(({ type }) => PAINTED.has(type));
  if (!links.length) return;
  const poses = new Map(parts.map((part) => [part.id, part]));
  const { g, width, height } = s;
  const pressures = links.some(({ type }) => type === 'hose') ? pneumaticNetwork(parts, links)(s.signals) : undefined;
  g.save();
  for (const link of links) {
    const a = poses.get(link.from);
    const b = poses.get(link.to);
    if (!a || !b || hidden.has(a.id) || hidden.has(b.id)) continue;
    const [from, to] = link.type === 'rope' ? [ropeAnchorPoint(a, b), ropeAnchorPoint(b, a)] : [at(a), at(b)];
    const [p, m, q] = [from, middle(link, a, b, from, to), to].map((v) => toScreen(camera, v, width, height));
    const style = linkStyle(s, link, a, b, pressures?.get(a.id) ?? 0);
    if (!p!.visible || !q!.visible || !style) continue;
    g.strokeStyle = style.color;
    g.lineWidth = style.width;
    g.setLineDash(style.dash);
    g.beginPath();
    g.moveTo(p!.x, p!.y);
    g.quadraticCurveTo(m!.x, m!.y, q!.x, q!.y);
    g.stroke();
  }
  g.restore();
}
