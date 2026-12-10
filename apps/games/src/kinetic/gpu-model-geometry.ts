import { CylinderGeometry, SphereGeometry, BoxGeometry, type BufferGeometry } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { compoundGeometry } from './gpu-compound-geometry.ts';
import { cageGeometry } from './gpu-hamster.ts';
import { familyOf } from './gpu-model-family.ts';
import { bevelledBlock, bolts, chamferedDisc, merge, stadium } from './gpu-model-shapes.ts';
import { endPoints, groovedPulley, tyredWheel } from './gpu-model-rims.ts';
import { qualityProfile, type RenderTier } from './scene-quality.ts';

export const BODY_DEPTH = 15;
export type DetailLevel = 'near' | 'far';

const bevelSegments = { low: 1, medium: 2, high: 3 } as const;

/** Depth of a part's body: spheres are as deep as they are wide, everything else is a 15 px slab. */
export const bodyDepth = (kind: Kind) => (PARTS[kind].sphere ? PARTS[kind].w : BODY_DEPTH);

/** The cheap silhouette drawn once a part is only a few pixels across. */
function farGeometry(kind: Kind): BufferGeometry {
  const spec = PARTS[kind];
  if (spec.sphere) return new SphereGeometry(spec.w / 2, 8, 6);
  if (spec.round) return new CylinderGeometry(spec.w / 2, spec.w / 2, BODY_DEPTH, 10).rotateX(Math.PI / 2);
  return new BoxGeometry(spec.w, spec.h, BODY_DEPTH);
}

function slab(w: number, h: number, tier: RenderTier, fasteners: readonly [number, number][] = []) {
  const body = bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]);
  return fasteners.length ? merge([body, ...bolts(fasteners, BODY_DEPTH / 2)]) : body;
}

function nearGeometry(kind: Kind, tier: RenderTier): BufferGeometry {
  const spec = PARTS[kind];
  const { w, h } = spec;
  const profile = qualityProfile(tier);
  const r = w / 2;
  switch (familyOf(kind)) {
    case 'hamster':
      return cageGeometry();
    case 'sphere':
      return new SphereGeometry(r, profile.sphereWidth, profile.sphereHeight);
    case 'compound':
      return compoundGeometry(spec.fixtures!, BODY_DEPTH);
    case 'gear':
      // Teeth live in the detail mesh; the rim sits below their roots so they stand out.
      return chamferedDisc(Math.max(r * 0.55, r - 7), BODY_DEPTH, profile.radial);
    case 'pulley':
      return groovedPulley(r, BODY_DEPTH, profile.radial);
    case 'wheel':
      return tyredWheel(r, BODY_DEPTH, profile.radial);
    case 'disc':
      return chamferedDisc(r, BODY_DEPTH, profile.radial);
    case 'conveyor':
      return stadium(w, h, BODY_DEPTH, tier === 'low' ? 4 : 8);
    case 'crate':
      return merge([
        bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]),
        ...[-1, 1].map((side) => new BoxGeometry(w * 0.86, 4, 1.4).translate(0, (side * h) / 3, BODY_DEPTH / 2 + 0.7)),
        new BoxGeometry(Math.hypot(w, h) * 0.8, 4, 1.4).rotateZ(Math.atan2(h, w)).translate(0, 0, BODY_DEPTH / 2 + 0.7),
      ]);
    case 'domino':
      return merge([
        bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]),
        new BoxGeometry(w * 0.6, 1.5, 1).translate(0, 0, BODY_DEPTH / 2 + 0.5),
      ]);
    case 'track':
      return slab(w, h, tier, h >= 10 ? endPoints(w, 'x') : []);
    case 'wall':
      return slab(w, h, tier, w >= 10 ? endPoints(h, 'y') : []);
    case 'arm':
    case 'lever':
      return slab(w, h, tier);
    case 'circuit':
      // Two terminal posts show where wires attach.
      return slab(
        w,
        h,
        tier,
        w >= 30 && h >= 20
          ? [
              [-w / 2 + 6, -h / 2 + 6],
              [w / 2 - 6, -h / 2 + 6],
            ]
          : [],
      );
    default:
      return slab(w, h, tier);
  }
}

/** Cages and compound guides are already plain; they keep one level. */
export const hasFarLevel = (kind: Kind) => familyOf(kind) !== 'hamster' && familyOf(kind) !== 'compound';

/** Body geometry for a kind at a quality tier and a zoom level of detail. */
export function bodyGeometry(kind: Kind, tier: RenderTier, level: DetailLevel = 'near'): BufferGeometry {
  return level === 'far' && hasFarLevel(kind) ? farGeometry(kind) : nearGeometry(kind, tier);
}
