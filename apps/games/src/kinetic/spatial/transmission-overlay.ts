import { Quaternion, Vector3, type Camera } from 'three';
import { tokens } from '../../../../../design/vendor/wbs/tokens.ts';
import { quatFromAngle } from '../../shared/machine-space.ts';
import { spatialAxle } from '../../shared/machine-spatial-transmission.ts';
import { spatialRackPose } from '../../shared/machine-spatial-rack.ts';
import { rackPair } from '../../shared/machine-rack-rules.ts';
import { validSpacing } from '../../shared/machine-transmission-rules.ts';
import { PARTS, type Part } from '../../shared/machine.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';

const center = (part: Part) => new Vector3(part.x, part.y, part.z ?? 0);

function beltStrands(a: Part, b: Part, start: Vector3, end: Vector3) {
  const firstRadius = PARTS[a.kind].w / 2;
  const secondRadius = PARTS[b.kind].w / 2;
  const span = end.clone().sub(start);
  const radial = (firstRadius - secondRadius) / span.length();
  const along = span.normalize();
  const axle = spatialAxle(a);
  const across = new Vector3(axle.x, axle.y, axle.z).cross(along).normalize();
  return [-1, 1].map((side) => {
    const normal = along
      .clone()
      .multiplyScalar(radial)
      .addScaledVector(across, side * Math.sqrt(1 - radial * radial));
    return [
      start.clone().addScaledVector(normal, firstRadius),
      end.clone().addScaledVector(normal, secondRadius),
    ] as const;
  });
}

// From the axle of the pinion square onto the rack, wherever the rack has moved.
function toothLine(a: Part, b: Part): readonly [Vector3, Vector3] | undefined {
  const pair = rackPair(a, b);
  const pose = pair && spatialRackPose(pair);
  if (!pose) return undefined;
  const turn = new Quaternion(...(pose.rack.q ?? quatFromAngle(pose.rack.a)));
  const foot = new Vector3(pose.along, 0, 0).applyQuaternion(turn).add(center(pose.rack));
  return [center(pose.pinion), foot];
}

export function paintSpatialTransmissions(s: EditorState, camera: Camera, parts: Part[], hidden: ReadonlySet<string>) {
  const links = s.design.links.filter(({ type }) => type === 'belt' || type === 'gear' || type === 'rack');
  if (!links.length) return;
  const poses = new Map(parts.map((part) => [part.id, part]));
  const placed = (id: string) => s.design.parts.find((part) => part.id === id);
  const { g, width, height } = s;
  g.save();
  g.lineWidth = tokens.border.focus;
  for (const { id, from, to, type } of links) {
    const a = poses.get(from);
    const b = poses.get(to);
    if (!a || !b || hidden.has(from) || hidden.has(to)) continue;
    const start = center(a);
    const end = center(b);
    // A running rack moves along its rail, so its placed pose tells whether it meshes.
    const [first, second] = s.running && type === 'rack' ? [placed(from) ?? a, placed(to) ?? b] : [a, b];
    const valid = validSpacing(first, second, 'spatial');
    g.strokeStyle = valid
      ? id === s.selectedLink
        ? tokens.color.dark.accent
        : tokens.color.dark.text
      : tokens.color.dark.danger;
    g.setLineDash(valid ? [] : [tokens.spacing.xs, tokens.spacing.xs]);
    const segments =
      valid && type === 'belt'
        ? beltStrands(a, b, start, end)
        : [(type === 'rack' && toothLine(a, b)) || ([start, end] as const)];
    g.beginPath();
    for (const [head, tail] of segments) {
      const p = toScreen(camera, head.toArray(), width, height);
      const q = toScreen(camera, tail.toArray(), width, height);
      if (!p.visible || !q.visible) continue;
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
    }
    g.stroke();
  }
  g.restore();
}
