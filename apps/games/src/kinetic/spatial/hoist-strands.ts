import type { Camera } from 'three';
import { hoistPort, isHoistType } from '../../shared/machine-hoist-rules.ts';
import { PARTS, type Part } from '../../shared/machine.ts';
import { hoistSag } from '../hoist-sag.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';
import type { Vec3 } from './types.ts';

const SPACING = 4;

/** Hoist ropes at the depth of their ports, one line for each strand; a slack one bows aside, as in the 2D view. */
export function paintSpatialHoists(s: EditorState, camera: Camera, parts: Part[], hidden: ReadonlySet<string>) {
  const links = s.design.links.filter(({ type }) => isHoistType(type));
  if (!links.length) return;
  const poses = new Map(parts.map((part) => [part.id, part]));
  const { g, width, height } = s;
  g.save();
  g.strokeStyle = '#d8bd91';
  g.lineWidth = 2;
  g.setLineDash([]);
  for (const { from, to, type } of links) {
    const block = poses.get(from);
    const load = poses.get(to);
    if (!block || !load || !isHoistType(type) || hidden.has(from) || hidden.has(to)) continue;
    const [left, right] = [hoistPort(block, 'hoistLeft'), hoistPort(block, 'hoistRight')];
    const port = type === 'hoistLeft' ? left : right;
    const span = Math.hypot(right.x - left.x, right.y - left.y, right.z - left.z);
    const outward = (type === 'hoistLeft' ? -1 : 1) / span;
    const bow = hoistSag(block, s.design.links, poses);
    const beside = ({ x, y, z = 0 }: Pick<Part, 'x' | 'y' | 'z'>, k: number): Vec3 => [
      x + (right.x - left.x) * outward * k,
      y + (right.y - left.y) * outward * k,
      z + (right.z - left.z) * outward * k,
    ];
    const strands = type === 'hoistRight' ? (PARTS[block.kind].hoistRatio ?? 1) : 1;
    for (let strand = 0; strand < strands; strand++) {
      const offset = (strand - (strands - 1) / 2) * SPACING;
      const [top, end] = [beside(port, offset), beside(load, offset)];
      const middle = beside({ x: (top[0] + end[0]) / 2, y: (top[1] + end[1]) / 2, z: (top[2] + end[2]) / 2 }, bow);
      const [p, m, q] = [top, middle, end].map((v) => toScreen(camera, v, width, height));
      if (!p!.visible || !q!.visible) continue;
      g.beginPath();
      g.moveTo(p!.x, p!.y);
      g.quadraticCurveTo(m!.x, m!.y, q!.x, q!.y);
      g.stroke();
    }
  }
  g.restore();
}
