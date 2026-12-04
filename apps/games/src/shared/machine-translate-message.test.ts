import { describe, expect, it } from 'vitest';
import { LIMIT } from './machine.ts';
import {
  parsePeerMessage,
  ORDINARY_MESSAGE_LIMIT,
  TRANSLATION_MESSAGE_LIMIT,
} from '../../worker/machine-peer-message.ts';
import {
  translation,
  translationEnvelope,
  translationParts,
  richTranslationParts,
} from '../../worker/machine-translate-fixture.ts';

describe('Scoped translation message size', () => {
  it('preserves the 4096-character ceiling for ordinary raw and versioned messages', () => {
    for (const command of [
      { t: 'cursor', x: 0, y: 0 },
      {
        ...translationEnvelope(translationParts(), 5),
        edit: { t: 'put', part: translationParts(1)[0] },
      },
    ]) {
      const raw = JSON.stringify(command).padEnd(ORDINARY_MESSAGE_LIMIT, ' ');
      expect(parsePeerMessage(raw)).toEqual(command);
      expect(parsePeerMessage(raw + ' ')).toBeUndefined();
    }
  });

  it('admits 240 fully described targets and exactly the larger ceiling only for a valid group envelope', () => {
    const parts = richTranslationParts(LIMIT);
    const envelope = translationEnvelope(parts, 5);
    const raw = JSON.stringify(envelope);
    expect(raw.length).toBeGreaterThan(ORDINARY_MESSAGE_LIMIT);
    expect(raw.length).toBeLessThan(TRANSLATION_MESSAGE_LIMIT);
    expect(parsePeerMessage(raw)).toEqual(envelope);
    expect(parsePeerMessage(raw.padEnd(TRANSLATION_MESSAGE_LIMIT, ' '))).toEqual(envelope);
    expect(parsePeerMessage(raw.padEnd(TRANSLATION_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
  });

  it('rejects raw group operations and oversized non-group, fake-group or malformed payloads', () => {
    const envelope = translationEnvelope(translationParts(), 5);
    for (const command of [
      translation(),
      { t: 'put', part: translationParts(1)[0] },
      { ...envelope, commandId: 'fake' },
      { ...envelope, edit: { ...envelope.edit, bases: [] } },
      { ...envelope, edit: { ...envelope.edit, dx: Infinity } },
      { ...envelope, edit: { t: 'edit', part: translationParts(1)[0] } },
    ])
      expect(parsePeerMessage(JSON.stringify(command).padEnd(4097, ' '))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(translation()))).toBeUndefined();
    for (const raw of ['{', 'null', '[]', '7', '{"t":5}', new ArrayBuffer(1)]) {
      expect(parsePeerMessage(raw)).toBeUndefined();
    }
  });
});
