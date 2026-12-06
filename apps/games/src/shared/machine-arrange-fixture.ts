import type { Part } from './machine.ts';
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
export const arrangementParts = (): Part[] => [
  { id: 'a', kind: 'ball', x: 100, y: 50, a: 0.7 },
  { id: 'b', kind: 'ramp', x: 170, y: 180, a: Math.PI / 2 },
  { id: 'c', kind: 'crate', x: 430, y: 250, a: 0.3 },
];
