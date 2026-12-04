import { describe, expect, it } from 'vitest';
import { LIMIT, type Blueprint, type Part } from './machine.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { parseEditEnvelope } from './machine-edit-envelope.ts';
import { decodeFragment, parseFragment, serializeFragment, CLIPBOARD_FRAGMENT_BYTES } from './machine-fragment.ts';
import { applyInsertFragment } from './machine-fragment-apply.ts';
import { fragmentId } from './machine-fragment-fixture.ts';
import { historyRoom, historyDo, historyUndo, historyRedo } from '../../worker/machine-history-fixture.ts';
import { parsePeerMessage, TRANSLATION_MESSAGE_LIMIT } from '../../worker/machine-peer-message.ts';

describe('Maximum bounded fragment capacity', () => {
  it('fits 240 rich parts and 240 fully described links within the existing clipboard and wire ceilings', () => {
    const base: Part = {
      id: fragmentId(1),
      kind: 'liftingCarriage',
      x: -8191.123456789123,
      y: -8191.123456789123,
      a: Number('-9999.123456789123'),
    };
    for (const parameter of instanceParameters(base.kind))
      if (parameter.kind === 'number')
        Object.assign(base, { [parameter.key]: parameter.min + (parameter.max - parameter.min) * 0.12345678901234568 });
    const parts = Array.from({ length: LIMIT }, (_, i) => ({ ...base, id: fragmentId(i + 1) }));
    const links = parts.map((p, i) => ({
      id: fragmentId(1000 + i),
      from: p.id,
      to: parts[(i + 1) % LIMIT].id,
      length: Number('12345.123456789123'),
      type: 'wire' as const,
      targetPort: 'reset' as const,
    }));
    const fragment = { parts, links },
      edit = { t: 'insert-fragment', fragment };
    const envelope = {
      t: 'edit-command',
      v: 1,
      commandId: fragmentId(9999),
      expectedRev: Number.MAX_SAFE_INTEGER - 1,
      edit,
    };
    const raw = JSON.stringify(envelope);
    expect(raw.length).toBeLessThan(TRANSLATION_MESSAGE_LIMIT);
    expect(parseEditEnvelope(envelope)).toEqual(envelope);
    expect(parsePeerMessage(raw)).toEqual(envelope);
    const clipboard = decodeFragment({
      format: 'kinetic-fragment',
      schemaVersion: 1,
      catalogVersion: 1,
      design: fragment,
    })!;
    const text = serializeFragment(clipboard)!;
    expect(new TextEncoder().encode(text).length).toBeLessThan(CLIPBOARD_FRAGMENT_BYTES);
    expect(parseFragment(text)).toStrictEqual(clipboard);
    // Structural admission is bounded; incompatible ports still fail domain admission atomically.
    const empty: Blueprint = { parts: [], links: [] };
    expect(applyInsertFragment(empty, -1, edit)).toBe(false);
    expect(empty).toEqual({ parts: [], links: [] });
    expect(
      parseEditEnvelope({
        ...envelope,
        edit: { ...edit, fragment: { ...fragment, parts: [...parts, { ...base, id: fragmentId(9000) }] } },
      }),
    ).toBeUndefined();
  });

  it('commits and reverses a legal 240-part/240-link fragment as one history step', async () => {
    const parts = Array.from({ length: LIMIT }, (_, i): Part => ({
      id: fragmentId(i + 1),
      kind: 'ball',
      x: (i % 24) * 40,
      y: Math.floor(i / 24) * 40,
      a: 0,
    }));
    const links = parts.map((part, i) => ({
      id: fragmentId(1000 + i),
      from: part.id,
      to: parts[(i + 1) % LIMIT].id,
      length: 50,
    }));
    const fragment = { parts, links },
      { session } = await historyRoom({ parts: [], links: [] });
    expect(await historyDo(session, { t: 'insert-fragment', fragment })).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toStrictEqual(fragment);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual({ parts: [], links: [] });
    expect(await historyRedo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toStrictEqual(fragment);
  });
});
