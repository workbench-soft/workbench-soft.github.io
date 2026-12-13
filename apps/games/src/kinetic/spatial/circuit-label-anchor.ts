import { Quaternion, Vector3, type Camera } from 'three';
import { toScreen } from './overlay-2d.ts';
import type { Solid } from './solid.ts';

type View = { width: number; height: number };

/** A label fits only when its oriented body has enough projected width and height. */
export function circuitAnchor(camera: Camera, view: View, solid: Solid, label: string) {
  const { width, height } = view;
  const center = toScreen(camera, solid.center, width, height);
  if (!center.visible || center.x < 0 || center.x > width || center.y < 0 || center.y > height) return null;
  const rotation = new Quaternion(...solid.q);
  const point = new Vector3();
  const [hx, hy, hz] = solid.half;
  let w = Infinity;
  let h = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const x of [-hx, hx])
    for (const y of [-hy, hy])
      for (const z of [-hz, hz]) {
        point.set(x, y, z).applyQuaternion(rotation);
        const projected = toScreen(
          camera,
          [point.x + solid.center[0], point.y + solid.center[1], point.z + solid.center[2]],
          width,
          height,
        );
        if (!projected.visible) return null;
        w = Math.min(w, projected.x);
        h = Math.min(h, projected.y);
        right = Math.max(right, projected.x);
        bottom = Math.max(bottom, projected.y);
      }
  const textWidth = label.length * 8 + 4;
  if (right - w < textWidth || bottom - h < 16) return null;
  if (center.x < textWidth / 2 || center.x > width - textWidth / 2 || center.y < 8 || center.y > height - 8)
    return null;
  return center;
}
