import type { RigidBody, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, type Link } from '../machine.ts';
import { closesTransmissionCycle, transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';

export type Rotor = { id: string; body: RigidBody; axis: Vector; factor: number; parent: number };
type Attached = { id: string; body: RigidBody; axis: Vector; width: number };
type Edge = { target: string; opposite: boolean };
export const axleDot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;

function component(root: Attached, rotors: Map<string, Attached>, graph: Map<string, Edge[]>, seen: Set<string>) {
  const queue: Rotor[] = [{ ...root, factor: 1, parent: -1 }];
  seen.add(root.id);
  for (const [index, source] of queue.entries()) {
    for (const edge of graph.get(source.id) ?? []) {
      if (seen.has(edge.target)) continue;
      const target = rotors.get(edge.target)!;
      const reverse = axleDot(source.axis, target.axis) < 0;
      const sign = reverse === edge.opposite ? 1 : -1;
      const factor = (sign * Math.sign(source.factor) * root.width) / target.width;
      queue.push({ ...target, factor, parent: index });
      seen.add(edge.target);
    }
  }
  return queue;
}

export function spatialTransmissionGraph(entries: SpatialEntry[], links: Link[], validate: boolean) {
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const rotors = new Map<string, Attached>();
  const graph = new Map<string, Edge[]>();
  const installed: Link[] = [];
  const meshes = new Map<number, Set<number>>();
  function add(entry: SpatialEntry) {
    const { model, body, rotor } = entry;
    if (!rotors.has(model.id)) {
      const axis = rotate(rotor!.body1().rotation(), { x: 0, y: 0, z: 1 });
      rotors.set(model.id, { id: model.id, body, axis, width: PARTS[model.kind].w });
    }
  }
  for (const link of links.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    if (link.type !== 'gear' && link.type !== 'belt') continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a?.rotor || !b?.rotor) continue;
    if (
      validate &&
      (transmissionType(a.model, b.model) !== link.type ||
        !validSpacing(a.model, b.model, 'spatial') ||
        closesTransmissionCycle(link.from, link.to, installed))
    )
      continue;
    add(a);
    add(b);
    installed.push(link);
    const opposite = link.type === 'gear';
    graph.set(link.from, [...(graph.get(link.from) ?? []), { target: link.to, opposite }]);
    graph.set(link.to, [...(graph.get(link.to) ?? []), { target: link.from, opposite }]);
    if (opposite) {
      const peers = meshes.get(a.body.handle) ?? new Set<number>();
      peers.add(b.body.handle);
      meshes.set(a.body.handle, peers);
    }
  }
  const seen = new Set<string>();
  const components = [...rotors.values()]
    .toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .flatMap((rotor) => (seen.has(rotor.id) ? [] : [component(rotor, rotors, graph, seen)]));
  return { components, installed, meshes };
}
