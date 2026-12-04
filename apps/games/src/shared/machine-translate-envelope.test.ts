import { describe, expect, it } from 'vitest';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import { translationEnvelope, translationParts } from '../../worker/machine-translate-fixture.ts';

describe('Translation durable envelope', () => {
  it('adds translation to v1 without accepting invalid revisions, IDs or target sets', () => {
    const envelope = translationEnvelope(translationParts(), 5);
    expect(parseEditEnvelope(envelope)).toEqual(envelope);
    for (const value of [
      { ...envelope, v: 2 },
      { ...envelope, commandId: 'not-a-uuid' },
      { ...envelope, expectedRev: -1 },
      { ...envelope, edit: { ...envelope.edit, bases: [] } },
      { ...envelope, edit: { ...envelope.edit, dy: Infinity } },
    ])
      expect(parseEditEnvelope(value)).toBeUndefined();
  });

  it('canonicalizes target and object key order while hashing all bases, deltas and the revision', async () => {
    const parts = translationParts();
    parts[0] = { ...parts[0], kind: 'gearDrive', driveSpeed: 4 };
    const envelope = translationEnvelope(parts, 5);
    const before = structuredClone(envelope);
    const hash = await editFingerprint(envelope);
    const reordered = translationEnvelope(parts.toReversed(), 5);
    reordered.edit = { dy: -5, bases: reordered.edit.bases, t: 'translate-parts', dx: 10 };
    expect(await editFingerprint(reordered)).toBe(hash);
    for (const change of [
      { ...envelope, expectedRev: 6 },
      { ...envelope, edit: { ...envelope.edit, dx: 11 } },
      { ...envelope, edit: { ...envelope.edit, dy: -6 } },
      translationEnvelope(
        parts.map((part, i) => (i ? part : { ...part, driveSpeed: 5 })),
        5,
      ),
      translationEnvelope(
        parts.map((part, i) => (i ? part : { ...part, x: part.x + 1 })),
        5,
      ),
      translationEnvelope(parts.slice(1), 5),
    ])
      expect(await editFingerprint(change)).not.toBe(hash);
    expect(envelope).toEqual(before);
  });
});
