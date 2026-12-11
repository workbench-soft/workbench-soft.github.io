import { coast } from './camera.ts';
import type { EditorState } from './state.ts';

type Motion = Pick<EditorState, 'velocity' | 'ox' | 'oy'>;

export function advanceCamera(s: Motion, dt: number, reducedMotion: boolean) {
  if (reducedMotion || Math.hypot(s.velocity.x, s.velocity.y) <= 0.02) {
    s.velocity = { x: 0, y: 0 };
    return false;
  }
  const glide = coast(s.velocity, Math.max(0, Math.min(40, dt)));
  s.velocity = glide.speed;
  s.ox += glide.dx;
  s.oy += glide.dy;
  return Math.hypot(s.velocity.x, s.velocity.y) > 0.02;
}
