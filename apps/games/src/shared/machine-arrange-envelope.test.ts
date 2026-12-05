import { describe, expect, it } from 'vitest';
import { parseEditEnvelope, editFingerprint } from './machine-edit-envelope.ts';
import { isArrangeParts } from './machine-arrange-command.ts';
import { arrange, arrangementParts } from './machine-arrange-fixture.ts';
import { historyId } from '../../worker/machine-history-fixture.ts';
import { EDIT_CAPABILITIES } from './machine-translate.ts';

const edit = arrange(arrangementParts(), { t: 'rotate', angle: 0.5 });
const envelope = { t: 'edit-command' as const, v: 1 as const, commandId: historyId(1), expectedRev: 5, edit };
describe('Additive arrangement envelope', () => {
  it('advertises authenticated support and validates all bounded geometry parameters', () => {
    expect(EDIT_CAPABILITIES).toContain('arrange-parts');
    expect(parseEditEnvelope(envelope)).toEqual(envelope);
    for (const operation of [
      { t: 'rotate', angle: NaN },
      { t: 'rotate', angle: Infinity },
      { t: 'rotate', angle: Math.PI * 2 + 0.1 },
      { t: 'rotate', angle: '1' },
      { t: 'align', axis: 'z', anchor: 'start' },
      { t: 'align', axis: 'x', anchor: 'wrong' },
      { t: 'distribute', axis: 'z' },
    ])
      expect(isArrangeParts({ ...edit, operation })).toBe(false);
    for (const bases of [
      [],
      [edit.bases[0], edit.bases[0]],
      Array.from({ length: 241 }, (_, i) => ({ ...edit.bases[0], id: 'p' + i })),
    ])
      expect(isArrangeParts({ ...edit, bases })).toBe(false);
    expect(isArrangeParts(arrange(edit.bases.slice(0, 1), { t: 'align', axis: 'x', anchor: 'start' }))).toBe(false);
    expect(isArrangeParts(arrange(edit.bases.slice(0, 2), { t: 'distribute', axis: 'x' }))).toBe(false);
  });
  it('signs exact bases, operation and revision while canonicalizing selection order', async () => {
    const original = await editFingerprint(envelope);
    expect(await editFingerprint({ ...envelope, edit: { ...edit, bases: edit.bases.toReversed() } })).toBe(original);
    for (const changed of [
      { ...envelope, expectedRev: 6 },
      { ...envelope, edit: { ...edit, operation: { t: 'rotate' as const, angle: 0.6 } } },
      { ...envelope, edit: { ...edit, bases: edit.bases.map((p, i) => (i ? p : { ...p, a: p.a + 0.1 })) } },
    ])
      expect(await editFingerprint(changed)).not.toBe(original);
  });
});
