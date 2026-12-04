import { describe, expect, it } from 'vitest';
import { EDIT_CAPABILITIES } from './machine-translate.ts';
import {
  EDIT_COMMAND,
  EDIT_PROTOCOL,
  editFingerprint,
  parseEditEnvelope,
  type EditEnvelope,
} from './machine-edit-envelope.ts';
import { deleteGroup, duplicateGroup, groupFixture } from './machine-group-fixture.ts';
import type { Command } from './machine-commands.ts';

const envelope = (edit: Command): EditEnvelope => ({
  t: EDIT_COMMAND,
  v: EDIT_PROTOCOL,
  commandId: '00000000-0000-4000-8000-000000000001',
  expectedRev: 4,
  edit,
});

describe('Group action protocol fingerprints', () => {
  it('advertises the new capability and admits only complete valid envelopes', () => {
    const bases = groupFixture().parts;
    expect(EDIT_CAPABILITIES).toContain('group-actions');
    for (const edit of [deleteGroup(bases), duplicateGroup(bases)])
      expect(parseEditEnvelope(envelope(edit))).toEqual(envelope(edit));
    expect(parseEditEnvelope(envelope({ ...duplicateGroup(bases), ids: [] }))).toBeUndefined();
    expect(parseEditEnvelope(envelope({ t: 'delete-parts', bases: [] }))).toBeUndefined();
  });

  it('canonicalizes paired base/new-ID order while signing settings, IDs and delta', async () => {
    const edit = duplicateGroup(groupFixture().parts);
    const base = await editFingerprint(envelope(edit));
    expect(
      await editFingerprint(envelope({ ...edit, bases: edit.bases.toReversed(), ids: edit.ids.toReversed() })),
    ).toBe(base);
    for (const changed of [
      { ...edit, ids: edit.ids.toReversed() },
      { ...edit, dx: edit.dx + 1 },
      { ...edit, dy: edit.dy - 1 },
      { ...edit, bases: edit.bases.map((p) => (p.kind === 'adjustableTimer' ? { ...p, delayTicks: 60 } : p)) },
    ])
      expect(await editFingerprint(envelope(changed))).not.toBe(base);
    const deletion = deleteGroup(edit.bases);
    expect(await editFingerprint(envelope(deletion))).toBe(
      await editFingerprint(envelope(deleteGroup(edit.bases.toReversed()))),
    );
    expect(await editFingerprint(envelope(deletion))).not.toBe(base);
    expect(await editFingerprint({ ...envelope(edit), expectedRev: 5 })).not.toBe(base);
  });
});
