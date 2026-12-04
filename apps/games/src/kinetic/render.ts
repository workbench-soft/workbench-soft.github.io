import type { EditorState } from './state.ts';
import { coast, projection } from './camera.ts';
import { paintBackground } from './background.ts';
import { disableScene } from './scene-control.ts';
import { paintGoals, paintParts } from './overlays.ts';
import { paintRoleZones } from './role-zone-overlay.ts';

export function draw(s: EditorState, now: number) {
  s.frameRequest = null;
  const dt = Math.min(40, Math.max(0, now - s.previousFrame));
  s.previousFrame = now;
  if (s.orbit && !s.turning && Math.hypot(s.velocity.x, s.velocity.y) > 0.02) {
    const glide = coast(s.velocity, dt);
    s.yaw = Math.max(-1.15, Math.min(1.15, s.yaw + glide.dx * 0.006));
    s.pitch = Math.max(-1.05, Math.min(1.05, s.pitch + glide.dy * 0.006));
    s.velocity = glide.speed;
    s.dirty = true;
  }
  for (const [id, cursor] of s.cursors) {
    if (now - cursor.at > 3000) {
      s.cursors.delete(id);
      s.dirty = true;
    }
  }
  if (!s.dirty && !s.running) return;
  s.dirty = false;
  s.g.setTransform(s.board.width / s.width, 0, 0, s.board.height / s.height, 0, 0);
  const accelerated = s.orbit && s.scene !== null;
  if (accelerated) s.g.clearRect(0, 0, s.width, s.height);
  else paintBackground(s);
  s.g.save();
  s.g.translate(s.ox, s.oy);
  s.g.scale(s.scale, s.scale);
  if (s.orbit) {
    const m = projection(s.yaw, s.pitch);
    s.g.translate(480, 310);
    s.g.transform(m.a, m.b, m.c, m.d, 0, 0);
    s.g.translate(-480, -310);
  }

  paintRoleZones(s);
  paintGoals(s);
  if (s.running) {
    const blend = 1 - Math.exp(-dt / 35);
    for (const [id, p] of s.current) {
      const t = s.targets.get(id);
      if (t) {
        p.x += (t.x - p.x) * blend;
        p.y += (t.y - p.y) * blend;
        p.a += (t.a - p.a) * blend;
      }
    }
  }
  if (accelerated) {
    try {
      s.scene?.render(s.current.values(), {
        width: s.width,
        height: s.height,
        scale: s.scale,
        ox: s.ox,
        oy: s.oy,
        yaw: s.yaw,
        pitch: s.pitch,
      });
    } catch {
      s.g.restore();
      disableScene(s);
      return;
    }
  }

  paintParts(s, accelerated);
  s.g.restore();
  if (s.running || (s.orbit && Math.hypot(s.velocity.x, s.velocity.y) > 0.02)) s.requestFrame?.();
}
