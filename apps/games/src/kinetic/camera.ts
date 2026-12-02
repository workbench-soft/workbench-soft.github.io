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
