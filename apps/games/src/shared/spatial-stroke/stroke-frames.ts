import { add, cross, dot, length, scale, sub, unit, type V3 } from '../machine-tunnel-frame.ts';
import { compileStrokePath } from './stroke-path.ts';
import { rolledSamples, type RolledSample } from './stroke-roll.ts';
import { isSpatialStroke, STROKE_EPSILON } from './stroke-types.ts';

export type ProfileSample = RolledSample & { side: V3; up: V3 };

function initialSide(tangent: V3): V3 {
  const horizontal = cross(tangent, [0, -1, 0]);
  if (length(horizontal) > STROKE_EPSILON) return unit(horizontal);
  const x: V3 = [1, 0, 0];
  return unit(sub(x, scale(tangent, dot(x, tangent))));
}

// Minimal rotation between tangents. The sampled fillets bound each turn to pi/8.
function transport(side: V3, previous: V3, tangent: V3): V3 {
  const axis = cross(previous, tangent);
  const first = cross(axis, side);
  const moved = add(add(side, first), scale(cross(axis, first), 1 / (1 + dot(previous, tangent))));
  return unit(sub(moved, scale(tangent, dot(moved, tangent))));
}

/** Parallel transport avoids flips when a track changes its slope or enters a vertical run. */
function profileFrames(samples: RolledSample[]): ProfileSample[] {
  let previous = samples[0].tangent;
  let side = initialSide(previous);
  return samples.map((sample) => {
    const { tangent, roll } = sample;
    side = transport(side, previous, tangent);
    previous = tangent;
    const up = cross(side, tangent);
    const cosine = Math.cos(roll);
    const sine = Math.sin(roll);
    return {
      ...sample,
      side: add(scale(side, cosine), scale(up, -sine)),
      up: add(scale(up, cosine), scale(side, sine)),
    };
  });
}

/** Shared local geometry for rendering and collider construction. No physics or DOM dependency. */
export function compileStroke(value: unknown, outerWidth: number) {
  if (!isSpatialStroke(value)) return { ok: false, reason: 'invalid' } as const;
  const result = compileStrokePath(value, outerWidth);
  if (!result.ok) return result;
  const samples = rolledSamples(value, result.path);
  if (!samples) return { ok: false, reason: 'segments' } as const;
  return { ok: true, path: result.path, frames: profileFrames(samples) } as const;
}
