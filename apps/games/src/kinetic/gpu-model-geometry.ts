import { CylinderGeometry, SphereGeometry, BoxGeometry, type BufferGeometry } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { compoundGeometry } from './gpu-compound-geometry.ts';
import { cageGeometry } from './gpu-hamster.ts';
import { familyOf } from './gpu-model-family.ts';
import { bevelledBlock, chamferedDisc, stadium } from './gpu-model-shapes.ts';
import { groovedPulley, tyredWheel } from './gpu-model-rims.ts';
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

function slab(w: number, h: number, tier: RenderTier) {
  return bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]);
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
      // Planks and the X brace come from the crate detail mesh in gpu-crate-detail.ts.
      return bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]);
    case 'domino':
      return bevelledBlock(w, h, BODY_DEPTH, bevelSegments[tier]);
    case 'track':
      return slab(w, h, tier);
    case 'wall':
      return slab(w, h, tier);
    case 'arm':
    case 'lever':
      return slab(w, h, tier);
    case 'circuit':
      return slab(w, h, tier);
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
