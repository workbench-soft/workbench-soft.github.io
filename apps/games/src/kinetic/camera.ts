// Keep the editing plane invertible across all camera input and restore paths.
export const clampYaw = (yaw: number) => Math.max(-1.15, Math.min(1.15, yaw));
export const clampPitch = (pitch: number) => Math.max(-1.05, Math.min(1.05, pitch));

// Orthographic orbit around the XY simulation plane. The inverse maps pointer input back to that plane.
export function projection(yaw: number, pitch: number) {
  const a = Math.cos(yaw);
  const b = Math.sin(yaw) * Math.sin(pitch);
  const d = Math.cos(pitch);
  return { a, b, c: 0, d, zx: Math.sin(yaw), zy: -Math.cos(yaw) * Math.sin(pitch) };
}

export function unproject(x: number, y: number, yaw: number, pitch: number) {
  const m = projection(yaw, pitch);
  const wx = x / m.a;
  return { x: wx, y: (y - m.b * wx) / m.d };
}

// A short flick glides to rest using the same exponential half-life approach as SkyAltar.
export type Sample = { x: number; y: number; t: number };
export type Velocity = { x: number; y: number };

export function releaseVelocity(samples: Sample[], now: number): Velocity {
  const recent = samples.filter((sample) => now - sample.t <= 80);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!first || !last || last.t - first.t < 8) return { x: 0, y: 0 };
  const dt = last.t - first.t;
  return {
    x: Math.max(-2, Math.min(2, (last.x - first.x) / dt)),
    y: Math.max(-2, Math.min(2, (last.y - first.y) / dt)),
  };
}

export function coast(speed: Velocity, dt: number) {
  const keep = Math.pow(0.5, dt / 180);
  const distance = ((1 - keep) * 180) / Math.LN2;
  return { dx: speed.x * distance, dy: speed.y * distance, speed: { x: speed.x * keep, y: speed.y * keep } };
}
