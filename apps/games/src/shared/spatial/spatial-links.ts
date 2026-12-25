import type { ImpulseJoint, RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import { spatialRopeOffset } from '../machine-rope-ends.ts';
import { validRopePose, ropeEndpoints } from '../machine-rope-rules.ts';
import { springProfile, springRestLength, validSpringEndpoints } from '../machine-spring-rules.ts';
import { weldOccupied, weldPair, weldSpacing } from '../machine-weld-rules.ts';
import { PARTS, type Body, type Link } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { winchMaximum } from '../machine-winch-settings.ts';
import { ropeHandles } from './spatial-ropes.ts';
import { conjugate, IDENTITY, multiply, ORIGIN, rotate, subtract } from './spatial-pose.ts';

type Ends = { a: Body; b: Body; bodyA: RigidBody; bodyB: RigidBody };
type Joiner = (R: RapierApi, world: World, ends: Ends, link: Link) => ImpulseJoint | undefined;
const byId = (a: Link, b: Link) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// The load keeps its pose relative to the mount; welded pairs don't collide, as in the planar world.
const weld: Joiner = (R, world, { a, b, bodyA, bodyB }) => {
  const pair = weldPair(a, b);
  if (!pair || !weldSpacing(a, b)) return undefined;
  const [mount, load] = pair.mount.id === a.id ? [bodyA, bodyB] : [bodyB, bodyA];
  const turn = conjugate(mount.rotation());
  const anchor = rotate(turn, subtract(load.translation(), mount.translation()));
  const data = R.JointData.fixed(anchor, multiply(turn, load.rotation()), ORIGIN, IDENTITY);
  const joint = world.createImpulseJoint(data, mount, load, true);
  joint.setContactsEnabled(false);
  return joint;
};

// The rope of a winch may pay out, so its hard limit is the longest cable.
const rope: Joiner = (R, world, { a, b, bodyA, bodyB }, link) => {
  if (!validRopePose(a, b, link.length)) return undefined;
  const { winch } = PARTS[ropeEndpoints(a, b)![0].kind];
  const length = winch ? winchMaximum(link.length, winch) : link.length;
  const [endA, endB] = [spatialRopeOffset(a, b), spatialRopeOffset(b, a)].map((x) => ({ x: x / PPM, y: 0, z: 0 }));
  return world.createImpulseJoint(R.JointData.rope(length / PPM, endA!, endB!), bodyA, bodyB, true);
};

// Stiffness and damping from the planar spring's frequency and damping ratio on the pair's reduced mass.
const spring: Joiner = (R, world, { a, b, bodyA, bodyB }, link) => {
  if (!validSpringEndpoints(a, b) || (!bodyA.isDynamic() && !bodyB.isDynamic())) return undefined;
  const masses = [bodyA, bodyB].filter((body) => body.isDynamic()).map((body) => body.mass());
  const mass = masses.length === 2 ? (masses[0]! * masses[1]!) / (masses[0]! + masses[1]!) : masses[0]!;
  const { frequency, damping } = springProfile(a, b);
  const omega = 2 * Math.PI * frequency;
  const rest = springRestLength(a, b, link.length) / PPM;
  const data = R.JointData.spring(rest, mass * omega * omega, 2 * mass * damping * omega, ORIGIN, ORIGIN);
  return world.createImpulseJoint(data, bodyA, bodyB, true);
};

/** Builds weld, rope and spring links in link ID order; other link types stay planned. */
export function connectSpatialLinks(
  R: RapierApi,
  world: World,
  bodies: Map<string, RigidBody>,
  items: Body[],
  links: Link[],
) {
  const parts = new Map(items.map((item) => [item.id, item]));
  const welds: Link[] = [];
  const ropes = new Set<string>();
  for (const link of links.toSorted(byId)) {
    const a = parts.get(link.from);
    const b = parts.get(link.to);
    const bodyA = bodies.get(link.from);
    const bodyB = bodies.get(link.to);
    if (!a || !b || !bodyA || !bodyB || a === b) continue;
    const ends = { a, b, bodyA, bodyB };
    if (link.type === 'weld' && !weldOccupied(a, b, welds) && weld(R, world, ends, link)) welds.push(link);
    if (link.type === 'rope') {
      const anchor = ropeEndpoints(a, b)?.[0].id;
      const joint = anchor && !ropes.has(anchor) && rope(R, world, ends, link);
      if (!joint) continue;
      ropes.add(anchor);
      const { winch } = PARTS[parts.get(anchor)!.kind];
      ropeHandles(items).set(joint.handle, (winch ? winchMaximum(link.length, winch) : link.length) / PPM);
    }
    if (!link.type) spring(R, world, ends, link);
  }
}
