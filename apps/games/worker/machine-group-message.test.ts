import { describe, expect, it } from 'vitest';
import { LIMIT } from '../src/shared/machine.ts';
import { parsePeerMessage, ORDINARY_MESSAGE_LIMIT, BULK_EDIT_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { translationEnvelope, richTranslationParts } from './machine-translate-fixture.ts';
import { GROUP_OPERATIONS, groupAction } from './machine-group-fixture.ts';

describe('Bounded group action envelopes', () => {
  it.each(GROUP_OPERATIONS)('admits fully described %s only within the durable bulk ceiling', (operation) => {
    const parts = richTranslationParts(LIMIT);
    const envelope = { ...translationEnvelope(parts, 5), edit: groupAction(operation, parts) };
    const raw = JSON.stringify(envelope);
    expect(raw.length).toBeGreaterThan(ORDINARY_MESSAGE_LIMIT);
    expect(raw.length).toBeLessThan(BULK_EDIT_MESSAGE_LIMIT);
    expect(parsePeerMessage(raw)).toEqual(envelope);
    expect(parsePeerMessage(raw.padEnd(BULK_EDIT_MESSAGE_LIMIT, ' '))).toEqual(envelope);
    expect(parsePeerMessage(raw.padEnd(BULK_EDIT_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(envelope.edit))).toBeUndefined();
    const small = groupAction(operation, parts.slice(0, 2));
    expect(parsePeerMessage(JSON.stringify(small))).toBeUndefined();
  });

  it.each(GROUP_OPERATIONS)('denies enlarged malformed %s without expanding ordinary limits', (operation) => {
    const parts = richTranslationParts(2);
    const envelope = { ...translationEnvelope(parts, 5), edit: groupAction(operation, parts) };
    for (const invalid of [
      { ...envelope, commandId: 'invalid' },
      { ...envelope, edit: { ...envelope.edit, bases: [] } },
      { ...envelope, edit: { ...envelope.edit, bases: [parts[0], parts[0]] } },
      { ...envelope, edit: { t: 'put', part: parts[0] } },
    ])
      expect(parsePeerMessage(JSON.stringify(invalid).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
  });

  it('rejects enlarged duplicate commands with invalid copy IDs or displacement', () => {
    const parts = richTranslationParts(2);
    const envelope = { ...translationEnvelope(parts, 5), edit: groupAction('duplicate-parts', parts) };
    for (const extra of [{ ids: [] }, { ids: ['same', 'same'] }, { dx: null }, { dy: 20000 }])
      expect(
        parsePeerMessage(
          JSON.stringify({ ...envelope, edit: { ...envelope.edit, ...extra } }).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' '),
        ),
      ).toBeUndefined();
  });
});
