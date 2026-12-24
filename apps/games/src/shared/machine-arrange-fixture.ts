import type { Blueprint, Part } from './machine.ts';
import { fragmentDesign } from './machine-fragment-fixture.ts';
import { ARRANGE_PARTS, type ArrangeOperation, type ArrangeParts } from './machine-arrange-command.ts';
export const arrange = (bases: readonly Part[], operation: ArrangeOperation): ArrangeParts => ({
  t: ARRANGE_PARTS,
  bases: structuredClone([...bases]),
  operation,
});
export const ARRANGE_OPERATIONS: ArrangeOperation[] = [
  ...(['x', 'y'] as const).flatMap((axis) =>
    (['start', 'center', 'end'] as const).map((anchor) => ({ t: 'align' as const, axis, anchor })),
  ),
  { t: 'distribute', axis: 'x' },
  { t: 'distribute', axis: 'y' },
  { t: 'rotate', angle: Math.PI / 2 },
];
const diagonal = (i: number) => 100 + i * 68 + i * i * 2;
/**
 * The fragment on an uneven diagonal, so that no alignment stacks one part on another. The last part, which
 * tests leave unselected, comes first: that keeps the rotation handle below the view toolbar.
 */
export function spreadFragment(): Blueprint {
  const design = fragmentDesign();
  const place = (i: number) => diagonal((i + 1) % design.parts.length);
  design.parts = design.parts.map((part, i) => ({ ...part, x: place(i), y: place(i) }));
  return design;
}
export const arrangementParts = (): Part[] => [
  { id: 'a', kind: 'ball', x: 100, y: 50, a: 0.7 },
  { id: 'b', kind: 'ramp', x: 170, y: 180, a: Math.PI / 2 },
  { id: 'c', kind: 'crate', x: 430, y: 250, a: 0.3 },
];
