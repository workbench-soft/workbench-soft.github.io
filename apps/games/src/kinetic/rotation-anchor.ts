import type { EditorState } from './state.ts';
import { projectPoint } from './viewport-fit.ts';
import { unproject } from './camera.ts';

export const ROTATION_TARGET_RADIUS = 22;
type View = Pick<EditorState, 'width' | 'height' | 'scale' | 'ox' | 'oy' | 'orbit' | 'yaw' | 'pitch' | 'roll'>;

// Keep the complete 44px idle target inside the canvas, then recover its true world-space vector.
export function rotationAnchor(view: View, centre: { x: number; y: number }, radius: number) {
  const top = projectPoint({ x: centre.x, y: centre.y - radius }, view.orbit ? view : undefined);
  const pivot = projectPoint(centre, view.orbit ? view : undefined);
  const inset = ROTATION_TARGET_RADIUS;
  const x = Math.max(inset, Math.min(view.width - inset, top.x * view.scale + view.ox));
  let y = Math.max(inset, Math.min(view.height - inset, top.y * view.scale + view.oy));
  if (Math.hypot(x - pivot.x * view.scale - view.ox, y - pivot.y * view.scale - view.oy) < inset)
    y = pivot.y * view.scale + view.oy < view.height / 2 ? view.height - inset : inset;
  let point = { x: (x - view.ox) / view.scale, y: (y - view.oy) / view.scale };
  if (view.orbit) {
    const flat = unproject(point.x - 480, point.y - 310, view.yaw, view.pitch, view.roll);
    point = { x: flat.x + 480, y: flat.y + 310 };
  }
  return {
    radius: Math.hypot(point.x - centre.x, point.y - centre.y),
    offset: Math.atan2(point.x - centre.x, centre.y - point.y),
  };
}
