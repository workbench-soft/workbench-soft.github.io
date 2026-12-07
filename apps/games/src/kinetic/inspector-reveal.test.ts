import { describe, expect, it } from 'vitest';
import { openContainingDetails } from './inspector-reveal.ts';

function node(tagName: string, parentElement?: HTMLElement, id = '') {
  return { tagName, id, parentElement: parentElement ?? null, open: false } as unknown as HTMLDetailsElement;
}

describe('Inspector deep navigation', () => {
  it('opens the requested disclosure and only its ancestors within the inspector', () => {
    const outer = node('DETAILS');
    const panel = node('ASIDE', outer, 'inspector-panel');
    const group = node('DETAILS', panel);
    const sibling = node('DETAILS', panel);
    const nested = node('DETAILS', group);
    openContainingDetails(nested);
    expect(nested.open).toBe(true);
    expect(group.open).toBe(true);
    expect(sibling.open).toBe(false);
    expect(outer.open).toBe(false);
  });
});
