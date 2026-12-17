import { compileStroke, type ProfileSample } from './stroke-frames.ts';
import { profileSection, type ProfileSection, type StrokeProfile } from './stroke-profile.ts';

/** Local physics coordinates, in px, with consistently outward triangle winding. */
export type StrokeMesh = { vertices: Float32Array; indices: Uint32Array };

function verticesOf(frames: ProfileSample[], section: ProfileSection): Float32Array {
  const vertices = new Float32Array(frames.length * section.ring.length * 3);
  let i = 0;
  for (const { point, side, up } of frames) {
    for (const [s, h] of section.ring) {
      vertices[i++] = point[0] + side[0] * s + up[0] * h;
      vertices[i++] = point[1] + side[1] * s + up[1] * h;
      vertices[i++] = point[2] + side[2] * s + up[2] * h;
    }
  }
  return vertices;
}

function indicesOf(count: number, { ring, cap }: ProfileSection): Uint32Array {
  const n = ring.length;
  const last = (count - 1) * n;
  const indices = new Uint32Array(last * 6 + cap.length * 2);
  let offset = 0;
  for (let start = 0; start < last; start += n) {
    for (let i = 0; i < n; i++) {
      const a = start + i;
      const b = start + ((i + 1) % n);
      indices.set([a, a + n, b + n, a, b + n, b], offset);
      offset += 6;
    }
  }
  indices.set(cap, offset);
  offset += cap.length;
  for (let i = 0; i < cap.length; i += 3) {
    indices.set([last + cap[i], last + cap[i + 2], last + cap[i + 1]], offset);
    offset += 3;
  }
  return indices;
}

/** A tiny link can collapse when converted to solver/GPU precision. Refuse the mesh rather than hide a gap. */
function hasArea({ vertices: v, indices }: StrokeMesh): boolean {
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const [x, y, z] = [v[b] - v[a], v[b + 1] - v[a + 1], v[b + 2] - v[a + 2]];
    const [u, w, t] = [v[c] - v[a], v[c + 1] - v[a + 1], v[c + 2] - v[a + 2]];
    const nx = y * t - z * w;
    const ny = z * u - x * t;
    const nz = x * w - y * u;
    if (!Number.isFinite(nx + ny + nz) || (nx === 0 && ny === 0 && nz === 0)) return false;
  }
  return true;
}

/** The caller still checks profile authorization, swept intersections and the level's total budget. */
export function compileStrokeMesh(value: unknown, profile: StrokeProfile) {
  const section = profileSection(profile);
  if (!section) return { ok: false, reason: 'profile' } as const;
  const compiled = compileStroke(value, section.outerWidth);
  if (!compiled.ok) return compiled;
  const mesh = { vertices: verticesOf(compiled.frames, section), indices: indicesOf(compiled.frames.length, section) };
  if (!hasArea(mesh)) return { ok: false, reason: 'mesh-degenerate' } as const;
  return { ...compiled, mesh } as const;
}
