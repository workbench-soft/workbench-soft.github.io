import type { Space } from './machine-space.ts';
import { spatialRackPose } from './machine-spatial-rack.ts';
import { PARTS, type Link, type Part } from './machine.ts';

export function rackPair(a: Part, b: Part) {
  const rack = PARTS[a.kind].rack ? a : PARTS[b.kind].rack ? b : undefined;
  const pinion = rack === a ? b : a;
  if (!rack || PARTS[pinion.kind].transmission !== 'gear') return;
  return { rack, pinion };
}

export function rackPose(a: Part, b: Part) {
  const pair = rackPair(a, b);
  if (!pair) return;
  const { rack, pinion } = pair;
  const dx = pinion.x - rack.x;
  const dy = pinion.y - rack.y;
  const c = Math.cos(rack.a);
  const s = Math.sin(rack.a);
  return { ...pair, along: dx * c + dy * s, normal: -dx * s + dy * c };
}

export function rackSpacing(a: Part, b: Part, space?: Space) {
  const pair = rackPair(a, b);
  const pose = pair && (space === 'spatial' ? spatialRackPose(pair) : rackPose(a, b));
  if (!pose) return false;
  const spec = PARTS[pose.rack.kind];
  const reach = spec.w / 2 - (spec.slide?.travel ?? 0) - 5;
  const offset = (spec.h + PARTS[pose.pinion.kind].w) / 2;
  return Math.abs(pose.along) <= reach && Math.abs(Math.abs(pose.normal) - offset) <= 5;
}

export function rackOccupied(a: Part, b: Part, links: Link[]) {
  const pair = rackPair(a, b);
  return !!pair && links.some((l) => l.type === 'rack' && [l.from, l.to].includes(pair.rack.id));
}
