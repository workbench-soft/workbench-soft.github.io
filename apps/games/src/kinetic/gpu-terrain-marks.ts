import { BoxGeometry, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial } from 'three';
import type { Level } from '../shared/machine-level-types.ts';
import { quatFromAngle, type Quat } from '../shared/machine-space.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import type { Zone } from '../shared/machine-terrain-types.ts';
import { quatToRender } from './spatial/types.ts';

/** Zones without an authored depth, and niche outlines, stand this deep in the 3D view. */
const MARK_DEPTH = 48;
const SOCKET = 40;
// A hatch can't show in a lit box, so each kind keeps its own hue and strength.
const ZONE_LOOK: Record<Zone['kind'], { color: string; opacity: number }> = {
  noBuild: { color: '#ef4444', opacity: 0.12 },
  buildOnly: { color: '#22c55e', opacity: 0.14 },
  hazard: { color: '#f97316', opacity: 0.32 },
  gate: { color: '#38bdf8', opacity: 0.3 },
};

function place(node: Mesh | LineSegments, x: number, y: number, z: number | undefined, q: Quat) {
  node.position.set(x, -y, z ?? 0);
  node.quaternion.set(...quatToRender(q));
  node.renderOrder = 2;
  return node;
}

/**
 * Translucent boxes for the zones of a level and a yellow outline for each niche, in three's y-up
 * space. They draw after the walls and don't hide the parts behind them.
 */
export function terrainMarks(level: Level): Group {
  const group = new Group();
  const { zones, sockets } = resolveTerrain(level);
  for (const zone of zones) {
    const look = ZONE_LOOK[zone.kind];
    const material = new MeshBasicMaterial({ color: look.color, transparent: true, opacity: look.opacity });
    material.depthWrite = false;
    const geometry = new BoxGeometry(zone.size.w, zone.size.h, zone.size.d ?? MARK_DEPTH);
    const mesh = new Mesh(geometry, material);
    mesh.name = `zone:${zone.id}`;
    group.add(place(mesh, zone.x, zone.y, zone.z, zone.q ?? quatFromAngle(zone.a ?? 0)));
  }
  const outline = new LineBasicMaterial({ color: '#facc15' });
  for (const socket of sockets) {
    const edges = new EdgesGeometry(new BoxGeometry(SOCKET, SOCKET, SOCKET));
    const lines = new LineSegments(edges, outline);
    lines.name = `socket:${socket.id}`;
    group.add(place(lines, socket.x, socket.y, socket.z, socket.q ?? quatFromAngle(socket.a ?? 0)));
  }
  return group;
}
