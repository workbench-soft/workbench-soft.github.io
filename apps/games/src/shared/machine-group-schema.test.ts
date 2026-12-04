import { describe, expect, it } from 'vitest';
import { isDeleteParts, isDuplicateParts, isGroupAction, isGroupActionType } from './machine-group-actions.ts';
import { deleteGroup, duplicateGroup, groupFixture } from './machine-group-fixture.ts';
import { LIMIT, WORLD } from './machine.ts';

describe('Bounded group action commands', () => {
  it('requires dense unique bases and validates all saved settings', () => {
    const parts = groupFixture().parts;
    for (const bases of [[], Array(1), [parts[0], undefined], [parts[0], parts[0]], Array(LIMIT + 1).fill(parts[0])]) {
      expect(isDeleteParts({ ...deleteGroup(parts), bases })).toBe(false);
      expect(isDuplicateParts({ ...duplicateGroup(parts), bases })).toBe(false);
    }
    expect(isDeleteParts(deleteGroup(parts))).toBe(true);
    expect(isDuplicateParts(duplicateGroup(parts))).toBe(true);
    const invalid = { ...parts[1], delayTicks: 601 };
    expect(isDeleteParts(deleteGroup([invalid]))).toBe(false);
    expect(isDuplicateParts(duplicateGroup([invalid]))).toBe(false);
    for (const value of [null, [], {}, { t: 'put', bases: parts }]) expect(isGroupAction(value)).toBe(false);
  });

  it('pairs each base with a distinct new valid ID, never a source ID', () => {
    const command = duplicateGroup(groupFixture().parts.slice(0, 2));
    for (const ids of [[], Array(2), ['one'], ['one', 'one'], ['switch', 'one'], ['a', 'x'.repeat(49)], ['a', 3]]) {
      expect(isDuplicateParts({ ...command, ids })).toBe(false);
    }
    expect(isDuplicateParts({ ...command, ids: ['A-9'.repeat(16), 'b'] })).toBe(true);
    expect(isGroupActionType('delete-parts')).toBe(true);
    expect(isGroupActionType('duplicate-parts')).toBe(true);
    expect(isGroupActionType(command)).toBe(false);
  });

  it('requires finite bounded deltas without coercion and permits an exact-position copy', () => {
    const command = duplicateGroup(groupFixture().parts);
    for (const value of [undefined, null, '1', true, NaN, Infinity, -Infinity, 2 * WORLD + 1]) {
      expect(isDuplicateParts({ ...command, dx: value })).toBe(false);
      expect(isDuplicateParts({ ...command, dy: value })).toBe(false);
    }
    expect(isDuplicateParts({ ...command, dx: 0, dy: 0 })).toBe(true);
    expect(isDuplicateParts({ ...command, dx: 2 * WORLD, dy: -2 * WORLD })).toBe(true);
  });
});
