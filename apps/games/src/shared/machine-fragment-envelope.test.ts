import { describe, expect, it } from 'vitest';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import type { Command } from './machine-commands.ts';
import { fragmentDesign, fragmentId, fragmentInsert } from './machine-fragment-fixture.ts';
import {
  parsePeerMessage,
  ORDINARY_MESSAGE_LIMIT,
  TRANSLATION_MESSAGE_LIMIT,
} from '../../worker/machine-peer-message.ts';

const envelope = <T extends Command>(edit: T) => ({
  t: 'edit-command' as const,
  v: 1 as const,
  commandId: fragmentId(9999),
  expectedRev: 12,
  edit,
});

describe('Fragment v1 identity and ingress', () => {
  it('validates both additive types and rejects raw or malformed fragment commands', () => {
    for (const command of [{ t: 'delete-parts', bases: fragmentDesign().parts }, fragmentInsert()]) {
      const wrapped = envelope(command);
      expect(parseEditEnvelope(wrapped)).toEqual(wrapped);
      expect(parsePeerMessage(JSON.stringify(command))).toBeUndefined();
      expect(parsePeerMessage(JSON.stringify({ t: command.t }))).toBeUndefined();
      expect(parseEditEnvelope({ ...wrapped, edit: { t: command.t } })).toBeUndefined();
    }
    for (const bases of [[], [fragmentDesign().parts[0], fragmentDesign().parts[0]], [null]])
      expect(parseEditEnvelope({ ...envelope(fragmentInsert()), edit: { t: 'delete-parts', bases } })).toBeUndefined();
  });

  it('hashes canonical delete bases independently of order but keeps insertion order, settings and links significant', async () => {
    const bases = fragmentDesign().parts;
    const deletion = envelope({ t: 'delete-parts', bases }),
      insertion = envelope(fragmentInsert());
    expect(await editFingerprint(deletion)).toBe(
      await editFingerprint(envelope({ t: 'delete-parts', bases: bases.toReversed() })),
    );
    const hash = await editFingerprint(insertion);
    for (const change of ['parts', 'links', 'setting', 'length', 'role']) {
      const next = structuredClone(insertion);
      if (change === 'parts') next.edit.fragment.parts = next.edit.fragment.parts.toReversed();
      if (change === 'links') next.edit.fragment.links = next.edit.fragment.links.toReversed();
      if (change === 'setting') next.edit.fragment.parts[3].clutchTorque = 10;
      if (change === 'length') next.edit.fragment.links[2].length++;
      if (change === 'role') next.edit.fragment.links[0].targetPort = 'reset';
      expect(await editFingerprint(next)).not.toBe(hash);
    }
    const altered = structuredClone(deletion);
    altered.edit.bases[3].clutchTorque = 10;
    expect(await editFingerprint(altered)).not.toBe(await editFingerprint(deletion));
  });

  it('grants the existing bulk ceiling only to fully validated envelopes without enlarging ordinary messages', () => {
    for (const command of [{ t: 'delete-parts', bases: fragmentDesign().parts }, fragmentInsert()]) {
      const wrapped = envelope(command),
        raw = JSON.stringify(wrapped);
      expect(parsePeerMessage(raw.padEnd(TRANSLATION_MESSAGE_LIMIT, ' '))).toEqual(wrapped);
      expect(parsePeerMessage(raw.padEnd(TRANSLATION_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
      expect(
        parsePeerMessage(JSON.stringify({ ...wrapped, commandId: 'bad' }).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' ')),
      ).toBeUndefined();
    }
    const ordinary = { ...envelope(fragmentInsert()), edit: { t: 'delete', id: 'source' } };
    expect(parsePeerMessage(JSON.stringify(ordinary).padEnd(ORDINARY_MESSAGE_LIMIT, ' '))).toEqual(ordinary);
    expect(parsePeerMessage(JSON.stringify(ordinary).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
  });
});
