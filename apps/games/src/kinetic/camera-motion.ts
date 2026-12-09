import { glideStep, gliding } from '@workbench-soft/view-rotation';
import { coast } from './camera.ts';
import { rotateOrbit } from './orientation.ts';
import type { EditorState } from './state.ts';

type Motion = Pick<EditorState, 'velocity' | 'inertia' | 'orbit' | 'yaw' | 'pitch' | 'roll' | 'ox' | 'oy'>;

export function advanceCamera(s: Motion, dt: number, reducedMotion: boolean) {
  if (reducedMotion || Math.hypot(s.velocity.x, s.velocity.y) <= 0.02) {
    s.velocity = { x: 0, y: 0 };
    return false;
  }
  const elapsed = Math.max(0, Math.min(40, dt));
  if (s.inertia === 'pan') {
    const glide = coast(s.velocity, elapsed);
    s.velocity = glide.speed;
    s.ox += glide.dx;
    s.oy += glide.dy;
  } else if (s.orbit) {
    const step = glideStep({ vx: s.velocity.x, vy: s.velocity.y }, elapsed);
    const { yaw, pitch } = s;
    const withinLimits = rotateOrbit(s, step.dx, step.dy);
    const { vx, vy } = step.speed;
    const speed = { vx: withinLimits || s.yaw !== yaw ? vx : 0, vy: withinLimits || s.pitch !== pitch ? vy : 0 };
    s.velocity = { x: speed.vx, y: speed.vy };
    return gliding(speed);
  } else s.velocity = { x: 0, y: 0 };
  return Math.hypot(s.velocity.x, s.velocity.y) > 0.02;
}
