import { describe, expect, it } from 'vitest';
import type { Blueprint } from '../shared/machine.ts';
import { linkOptions, validLinkSelection } from './link-model.ts';

const design: Blueprint = {
  parts: [
    { id: 'a', kind: 'ball', x: 0, y: 0, a: 0 },
    { id: 'b', kind: 'beam', x: 100, y: 0, a: 0 },
    { id: 'c', kind: 'ball', x: 200, y: 0, a: 0 },
  ],
  links: [
    { id: 'wire', from: 'a', to: 'b', length: 0, type: 'wire' },
    { id: 'spring', from: 'b', to: 'c', length: 100 },
  ],
};

describe('Connection picker model', () => {
  it('describes only incident connections with the correct wire direction', () => {
    expect(linkOptions(design, 'a')).toEqual([{ id: 'wire', label: 'Wire to 2. Platform' }]);
    expect(linkOptions(design, 'b')).toEqual([
      { id: 'wire', label: 'Wire from 1. Brass ball' },
      { id: 'spring', label: 'Spring to 3. Brass ball' },
    ]);
    expect(linkOptions(design, '')).toEqual([]);
  });

  it('clears a deleted connection instead of selecting a different one', () => {
    const options = linkOptions(design, 'b');
    expect(validLinkSelection(options, 'wire')).toBe('wire');
    const remaining = options.filter((item) => item.id !== 'wire');
    expect(validLinkSelection(remaining, 'wire')).toBe('');
    expect(validLinkSelection(linkOptions(design, 'c'), 'wire')).toBe('');
  });
});
