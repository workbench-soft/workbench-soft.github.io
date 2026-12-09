import { CHAIN_PARTS } from './machine-chain-catalog.ts';
import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { fill } from '../kinetic/i18n/define.ts';
import { chainCopy } from '../kinetic/chain-copy.ts';

const en = chainCopy('en');
const BEADS = [1, 2, 3, 4];

// Four beads hang from a fixed anchor. Released level, the chain folds as it
// swings down, and only its real colliding end bead reaches the domino.
function chainLesson(kind: keyof typeof CHAIN_PARTS, tile: 'domino' | 'dominoHeavy'): Authored {
  const puzzle = mission(
    fill(en.title, { name: CHAIN_PARTS[kind].name }),
    en.description,
    en.hint,
    [
      part('challenge-anchor', 'ropeAnchor', 400, 100),
      part('challenge-ledge', 'shortBeam', 400, 320),
      part('challenge-tile', tile, 400, tile === 'domino' ? 280 : 285),
    ],
    [{ id: 'challenge-tile', kind: 'topple', x: 400, y: 280, via: kind }],
    { [kind]: BEADS.length },
    BEADS.map((i) => part('solution-bead-' + i, kind, 400 + 40 * i, 100)),
  );
  puzzle.level.ropes = BEADS.length;
  puzzle.solutionWires = BEADS.map((i) => [
    i === 1 ? 'challenge-anchor' : 'solution-bead-' + (i - 1),
    'solution-bead-' + i,
  ]);
  return puzzle;
}

export const CHAIN_MISSIONS = [chainLesson('chainBead', 'domino'), chainLesson('heavyChainLink', 'dominoHeavy')];
