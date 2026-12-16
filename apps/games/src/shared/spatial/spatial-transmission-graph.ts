import type { RigidBody, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { PARTS, type Link } from '../machine.ts';
import { closesTransmissionCycle, transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { rotate } from './spatial-pose.ts';

type Axle = { id: string; body: RigidBody; axis: Vector; width: number; switched: boolean; torque: number };
export type Rotor = Axle & { factor: number; parent: number };
export type Coupling = { link: Link; a: Axle; b: Axle; ratio: number; torque: number };
export const axleDot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;
const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function attached(entry: SpatialEntry): Axle {
  const { model, body, rotor } = entry;
  const spec = PARTS[model.kind];
  const axis = rotate(rotor!.body1().rotation(), { x: 0, y: 0, z: 1 });
  const torque = spec.clutchTorque === undefined ? Infinity : (model.clutchTorque ?? spec.clutchTorque);
  return { id: model.id, body, axis, width: spec.w, switched: !!spec.clutch, torque };
}

export function spatialTransmissionGraph(entries: SpatialEntry[], links: Link[], validate: boolean) {
  const byPart = new Map(entries.map((entry) => [entry.model.id, entry]));
  const axles = new Map<string, Axle>();
  function axle(entry: SpatialEntry) {
    const id = entry.model.id;
    const existing = axles.get(id) ?? attached(entry);
    axles.set(id, existing);
    return existing;
  }
  const installed: Link[] = [];
  const couplings: Coupling[] = [];
  const meshes = new Map<number, Set<number>>();
  for (const link of links.toSorted(byId)) {
    if (link.type !== 'gear' && link.type !== 'belt') continue;
    const first = byPart.get(link.from);
    const second = byPart.get(link.to);
    if (!first?.rotor || !second?.rotor) continue;
    if (
      validate &&
      (transmissionType(first.model, second.model) !== link.type ||
        !validSpacing(first.model, second.model, 'spatial') ||
        closesTransmissionCycle(link.from, link.to, installed))
    )
      continue;
    const a = axle(first);
    const b = axle(second);
    const opposite = link.type === 'gear';
    const reverse = axleDot(a.axis, b.axis) < 0;
    const ratio = ((opposite === reverse ? -1 : 1) * b.width) / a.width;
    installed.push(link);
    couplings.push({ link, a, b, ratio, torque: Math.min(a.torque, b.torque / Math.abs(ratio)) });
    if (opposite) {
      const peers = meshes.get(a.body.handle) ?? new Set<number>();
      peers.add(b.body.handle);
      meshes.set(a.body.handle, peers);
    }
  }
  return { couplings, installed, meshes };
}

type Edge = { target: Axle; sign: number };

/** A finite clutch is solved separately between rigid components, including isolated axles. */
export function rigidComponents(active: Coupling[]) {
  const axles = new Map<string, Axle>();
  const graph = new Map<string, Edge[]>();
  for (const { a, b, ratio, torque } of active) {
    axles.set(a.id, a);
    axles.set(b.id, b);
    if (torque !== Infinity) continue;
    const sign = -Math.sign(ratio);
    graph.set(a.id, [...(graph.get(a.id) ?? []), { target: b, sign }]);
    graph.set(b.id, [...(graph.get(b.id) ?? []), { target: a, sign }]);
  }
  const seen = new Set<string>();
  return [...axles.values()].toSorted(byId).flatMap((root) => {
    if (seen.has(root.id)) return [];
    const queue: Rotor[] = [{ ...root, factor: 1, parent: -1 }];
    seen.add(root.id);
    for (const [index, source] of queue.entries()) {
      for (const { target, sign } of graph.get(source.id) ?? []) {
        if (seen.has(target.id)) continue;
        const factor = (sign * Math.sign(source.factor) * root.width) / target.width;
        queue.push({ ...target, factor, parent: index });
        seen.add(target.id);
      }
    }
    return [queue];
  });
}
