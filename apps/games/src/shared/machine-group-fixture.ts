import type { Blueprint, Part } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { DELETE_PARTS, DUPLICATE_PARTS, type DeleteParts, type DuplicateParts } from './machine-group-command.ts';

export const deleteGroup = (bases: Part[]): DeleteParts => ({ t: DELETE_PARTS, bases: structuredClone(bases) });
export const duplicateGroup = (bases: Part[], dx = 24, dy = 24): DuplicateParts => ({
  t: DUPLICATE_PARTS,
  bases: structuredClone(bases),
  ids: bases.map((base) => 'copy-' + base.id),
  dx,
  dy,
});
export function groupLinkIds() {
  let next = 0;
  return () => 'copy-link-' + next++;
}

export function groupFixture(): Blueprint {
  return {
    parts: [
      { ...part('switch', 'manualSwitch', 100, 100), switchOn: true },
      { ...part('timer', 'adjustableTimer', 200, 100), delayTicks: 120 },
      part('latch', 'setResetLatch', 300, 100),
      part('outside', 'switchedWheel', 400, 100),
    ],
    links: [
      { id: 'wire-a', type: 'wire', from: 'switch', to: 'timer', length: 0 },
      { id: 'wire-b', type: 'wire', from: 'timer', to: 'latch', length: 0, targetPort: 'reset' },
      { id: 'wire-outside', type: 'wire', from: 'latch', to: 'outside', length: 0 },
    ],
  };
}
