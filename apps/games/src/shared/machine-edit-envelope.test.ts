import { describe, expect, it } from 'vitest';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';

const part = { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 };
const raw = {
  t: 'edit-command',
  v: 1,
  commandId: '00000000-0000-4000-8000-000000000001',
  expectedRev: 3,
  edit: { t: 'put', part },
};

describe('Kinetic versioned edits', () => {
  it('accepts valid durable design edits and rejects unsupported protocol or payload', () => {
    expect(parseEditEnvelope(raw)).toBeDefined();
    for (const value of [
      { ...raw, v: 2 },
      { ...raw, commandId: 'invalid' },
      { ...raw, expectedRev: -1 },
      { ...raw, expectedRev: Number.MAX_SAFE_INTEGER },
      { ...raw, edit: { t: 'play' } },
      { ...raw, edit: { t: 'edit', part } },
      { ...raw, edit: { t: 'put', part: { ...part, x: Infinity } } },
    ]) {
      expect(parseEditEnvelope(value)).toBeUndefined();
    }
  });

  it('binds the receipt to the revision and normalized operation rather than key order', async () => {
    const envelope = parseEditEnvelope(raw)!;
    const reordered = parseEditEnvelope({
      ...raw,
      edit: { part: { a: part.a, y: part.y, x: part.x, kind: part.kind, id: part.id }, t: 'put' },
    })!;
    const changed = parseEditEnvelope({ ...raw, expectedRev: 4 })!;
    expect(await editFingerprint(envelope)).toBe(await editFingerprint(reordered));
    expect(await editFingerprint(envelope)).not.toBe(await editFingerprint(changed));
  });
});
