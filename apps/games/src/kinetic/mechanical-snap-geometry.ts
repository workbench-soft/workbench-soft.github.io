import { PARTS, type Part } from '../shared/machine.ts';
import { rackPose } from '../shared/machine-rack-rules.ts';
import { transmissionType } from '../shared/machine-transmission-rules.ts';

// Project to the closest exact mesh position; domain validation remains authoritative.
export function meshPosition(moving: Part, anchor: Part) {
  const type = transmissionType(moving, anchor);
  if (type === 'gear') {
    const dx = moving.x - anchor.x;
    const dy = moving.y - anchor.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    const radius = (PARTS[moving.kind].w + PARTS[anchor.kind].w) / 2;
    return { x: anchor.x + (dx * radius) / distance, y: anchor.y + (dy * radius) / distance, type };
  }
  if (type !== 'rack') return;
  const pose = rackPose(moving, anchor);
  if (!pose) return;
  const spec = PARTS[pose.rack.kind];
  // Stay inside the strict endpoint bound after rotating back to rack coordinates.
  const reach = Math.max(0, spec.w / 2 - (spec.slide?.travel ?? 0) - 5 - 1e-7);
  const along = Math.max(-reach, Math.min(reach, pose.along));
  const normal = ((Math.sign(pose.normal) || 1) * (spec.h + PARTS[pose.pinion.kind].w)) / 2;
  const c = Math.cos(pose.rack.a);
  const s = Math.sin(pose.rack.a);
  const direction = pose.pinion === moving ? 1 : -1;
  return {
    x: moving.x + direction * ((along - pose.along) * c - (normal - pose.normal) * s),
    y: moving.y + direction * ((along - pose.along) * s + (normal - pose.normal) * c),
    type,
  };
}
