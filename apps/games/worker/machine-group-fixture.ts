import type { Part } from '../src/shared/machine.ts';
import type { DeleteParts, DuplicateParts } from '../src/shared/machine-group-actions.ts';
import { translationRoom } from './machine-translate-fixture.ts';

export const GROUP_OPERATIONS = ['duplicate-parts', 'delete-parts'] as const;
export type GroupOperation = (typeof GROUP_OPERATIONS)[number];

export function groupAction(operation: GroupOperation, bases: Part[]): DeleteParts | DuplicateParts {
  return operation === 'delete-parts'
    ? { t: operation, bases: structuredClone(bases) }
    : {
        t: operation,
        bases: structuredClone(bases),
        ids: bases.map((_, index) => 'copy-' + index),
        dx: 24,
        dy: 24,
      };
}

export async function groupRoom(operation: GroupOperation) {
  const room = await translationRoom();
  await room.session.edit({ t: 'link', from: 'part-1', to: 'part-2' });
  const edit = groupAction(operation, room.session.record.design.parts.slice(0, 2));
  return { ...room, edit };
}
