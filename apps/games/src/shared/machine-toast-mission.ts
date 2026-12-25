import { linked } from './machine-appliance-missions.ts';
import { mission, part } from './machine-puzzle-builder.ts';
import { applianceCopy } from '../kinetic/appliance-copy.ts';

const { slices } = applianceCopy('en');
const [X, Y, SIDE, TILT] = [480, 420, 130, 0.3];

/** G08: one toaster throws the slice on its top, the player's empty one its own, and both land in the basket. */
export const TOAST_MISSION = linked(
  mission(
    slices.title,
    slices.description,
    slices.hint,
    [
      { ...part('challenge-socket', 'wallSocket', X, 200), switchOn: true },
      part('challenge-basket', 'basket', X, 433),
      part('challenge-floor', 'longBeam', X, 470),
      { ...part('challenge-toaster', 'toaster', X - SIDE, Y), a: TILT },
      { ...part('challenge-slice', 'toastSlice', 361, 384), a: TILT },
    ],
    [{ id: 'challenge-basket', kind: 'fill', count: 2, x: X, y: 433 }],
    { toaster: 1 },
    [{ ...part('solution-toaster', 'toaster', X + SIDE, Y), a: -TILT }],
  ),
  [],
  [
    ['challenge-socket', 'challenge-toaster'],
    ['challenge-socket', 'solution-toaster'],
  ],
);
