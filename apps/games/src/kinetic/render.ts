import type { EditorState } from './state.ts';
import { updateOrbitIndicator } from './orbit-indicator.ts';
import { projection } from './camera.ts';
import { advanceCamera } from './camera-motion.ts';
import { paintBackground } from './background.ts';
import { disableScene } from './scene-control.ts';
import { paintGoals, paintParts } from './overlays.ts';
import { paintRoleZones } from './role-zone-overlay.ts';
import { paintTerrain } from './terrain-paint.ts';
import { paintMarquee } from './selection-marquee.ts';
import { paintRotationHandle } from './rotation-handle.ts';
import { paintStretchHandles } from './part-stretch-handle.ts';
import { paintInspection } from './inspection-overlay.ts';
import { replayIsOpen } from './replay-presence.ts';
import { paintOffscreen } from './offscreen-overlay.ts';
import { notePulses, paintPulses } from './motion-pulse.ts';
import { presenceFrame } from './presence-sync.ts';
import { isSpatial, spatialController } from './spatial/mode.ts';
import { clearContextTools, updateContextTools } from './context-tool-ui.ts';

export function draw(s: EditorState, now: number) {
  s.frameRequest = null;
  if (replayIsOpen(s)) return;
  const dt = Math.min(40, Math.max(0, now - s.previousFrame));
  s.previousFrame = now;
  const wasMoving = Math.hypot(s.velocity.x, s.velocity.y) > 0.02;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coasting = !s.pan && !s.turning && !s.touch.points.size && advanceCamera(s, dt, reducedMotion);
  if (wasMoving) s.dirty = true;
  for (const [id, cursor] of s.cursors) {
    if (now - cursor.at > 3000) {
      s.cursors.delete(id);
      s.dirty = true;
    }
  }
  if (presenceFrame(s)) s.dirty = true;
  if (!s.dirty && !s.running) return;
  s.dirty = false;
  const spatial = spatialController(s);
  if (spatial) return spatial.draw(s, now, reducedMotion);
  if (isSpatial(s)) clearContextTools(s);
  else updateContextTools(s);
  updateOrbitIndicator(s);
  s.g.setTransform(s.board.width / s.width, 0, 0, s.board.height / s.height, 0, 0);
  const accelerated = s.orbit && s.scene !== null;
  if (accelerated) s.g.clearRect(0, 0, s.width, s.height);
  else paintBackground(s);
  s.g.save();
  s.g.translate(s.ox, s.oy);
  s.g.scale(s.scale, s.scale);
  if (s.orbit) {
    const m = projection(s.yaw, s.pitch, s.roll);
    s.g.translate(480, 310);
    s.g.transform(m.a, m.b, m.c, m.d, 0, 0);
    s.g.translate(-480, -310);
  }

  paintTerrain(s, accelerated);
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
      // The editor state carries every field of the board view the scene reads.
      s.scene?.render(s.current.values(), s, s.running, now);
    } catch {
      s.g.restore();
      disableScene(s);
      return;
    }
  }

  paintParts(s, accelerated);
  paintInspection(s);
  notePulses(s, now, reducedMotion);
  const pulsing = paintPulses(s.g, s, now);
  s.g.restore();
  paintMarquee(s);
  paintRotationHandle(s);
  paintStretchHandles(s);
  paintOffscreen(s);
  if (pulsing) s.dirty = true;
  if (s.running || coasting || pulsing) s.requestFrame?.();
}
