import { describe, expect, it } from 'vitest';
import { CLIPBOARD_FRAGMENT_BYTES, decodeFragment, parseFragment, serializeFragment } from './machine-fragment.ts';
import { fragmentSelection } from './machine-fragment-fixture.ts';

describe('Versioned bounded clipboard fragments', () => {
  it('round trips canonical physical data while copying entities and excluding top-level metadata', () => {
    const { fragment } = fragmentSelection();
    const decoded = decodeFragment({ ...fragment, name: 'Saved selection', room: 'private-source' })!;
    expect(decoded).toStrictEqual(fragment);
    expect(decoded.design.parts[0]).not.toBe(fragment.design.parts[0]);
    expect(decoded.design.links[0]).not.toBe(fragment.design.links[0]);
    expect(parseFragment(serializeFragment(decoded)!)).toStrictEqual(fragment);
  });

  it('rejects unknown versions, wrong formats, empty selections and invalid endpoints or identities', () => {
    const { fragment } = fragmentSelection(),
      { design } = fragment;
    for (const value of [
      null,
      [],
      design,
      { ...fragment, format: 'blueprint' },
      { ...fragment, schemaVersion: 2 },
      { ...fragment, catalogVersion: 2 },
      { ...fragment, design: { parts: [], links: [] } },
      { ...fragment, design: { ...design, parts: [...design.parts, design.parts[0]] } },
      { ...fragment, design: { ...design, links: [{ ...design.links[0], to: 'absent' }] } },
    ])
      expect(decodeFragment(value)).toBeUndefined();
    for (const raw of ['{', 'null', '[]', 'not a fragment']) expect(parseFragment(raw)).toBeUndefined();
  });

  it('rejects unrecognized part and link fields instead of silently dropping physical parameters', () => {
    const { fragment } = fragmentSelection();
    const part = structuredClone(fragment),
      link = structuredClone(fragment);
    Object.assign(part.design.parts[0], { futureTorque: 12 });
    Object.assign(link.design.links[0], { stiffness: 0.4 });
    for (const value of [part, link]) {
      expect(decodeFragment(value)).toBeUndefined();
      expect(parseFragment(JSON.stringify(value))).toBeUndefined();
      expect(serializeFragment(value)).toBeUndefined();
    }
  });

  it('enforces the UTF8 ceiling before parsing, including multibyte metadata and boundary whitespace', () => {
    const { fragment } = fragmentSelection(),
      raw = serializeFragment(fragment)!;
    expect(parseFragment(raw.padEnd(CLIPBOARD_FRAGMENT_BYTES, ' '))).toEqual(fragment);
    expect(parseFragment(raw.padEnd(CLIPBOARD_FRAGMENT_BYTES + 1, ' '))).toBeUndefined();
    const multibyte = JSON.stringify({ ...fragment, name: '😀'.repeat(40000) });
    expect(multibyte.length).toBeLessThan(CLIPBOARD_FRAGMENT_BYTES);
    expect(parseFragment(multibyte)).toBeUndefined();
  });
});
