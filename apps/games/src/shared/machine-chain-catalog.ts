import { payload, type PartSpec } from './machine-materials.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { chainCopy } from '../kinetic/chain-copy.ts';

const en = chainCopy('en');
const PITCH = 48;

// Articulated chains: each bead is a real colliding body. A max-length rope
// joint links it to the previous bead, so the chain folds but never pushes.
function bead(kind: 'chainBead' | 'heavyChainLink', size: number, color: string, density: number): PartSpec {
  return {
    ...payload(en[kind], size, size, color, true, density, 0.08),
    friction: 0.6,
    chainLink: PITCH,
    detail: fill(en.detail, { pitch: PITCH }),
  };
}

export const CHAIN_PARTS = {
  chainBead: bead('chainBead', 24, '#9fb0c4', 3),
  heavyChainLink: bead('heavyChainLink', 30, '#6f7f95', 6),
} as const satisfies Record<string, PartSpec>;
