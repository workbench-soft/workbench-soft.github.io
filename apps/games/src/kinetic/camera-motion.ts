import { coast } from './camera.ts';
import type { EditorState } from './state.ts';

type Motion = Pick<EditorState, 'velocity' | 'inertia' | 'orbit' | 'yaw' | 'pitch' | 'ox' | 'oy'>;

export function advanceCamera(s: Motion, dt: number, reducedMotion: boolean) {
  if (reducedMotion || Math.hypot(s.velocity.x, s.velocity.y) <= 0.02) {
    s.velocity = { x: 0, y: 0 };
    return false;
  }
  const glide = coast(s.velocity, Math.max(0, Math.min(40, dt)));
  s.velocity = glide.speed;
  if (s.inertia === 'pan') {
    s.ox += glide.dx;
    s.oy += glide.dy;
  } else if (s.orbit) {
    const yaw = s.yaw + glide.dx * 0.006;
    const pitch = s.pitch + glide.dy * 0.006;
    s.yaw = Math.max(-1.15, Math.min(1.15, yaw));
    s.pitch = Math.max(-1.05, Math.min(1.05, pitch));
    if (yaw !== s.yaw) s.velocity.x = 0;
    if (pitch !== s.pitch) s.velocity.y = 0;
  } else s.velocity = { x: 0, y: 0 };
  return Math.hypot(s.velocity.x, s.velocity.y) > 0.02;
}
