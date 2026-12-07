// @vitest-environment jsdom
import { h, render } from 'preact';
import { describe, expect, it, vi } from 'vitest';
import { LibraryFilters } from '../components/kinetic/LibraryFilters.tsx';
import { defaultLibraryFilter } from './library-model.ts';
import type { LibraryScope } from './library-preferences.ts';

describe('Mounted Kinetic library filters', () => {
  it('opens native options and changes collections through the real Preact component', () => {
    const root = document.createElement('div');
    const onScope = vi.fn<(next: LibraryScope) => void>();
    render(
      h(LibraryFilters, {
        filter: defaultLibraryFilter,
        scope: 'basics',
        hasBasics: true,
        hasUnavailable: false,
        onFilter: () => {},
        onScope,
      }),
      root,
    );
    try {
      const details = root.querySelector<HTMLDetailsElement>('#library-options');
      const selector = root.querySelector<HTMLSelectElement>('select[aria-label="Part collection"]');
      expect(details?.open).toBe(false);
      expect(root.querySelector('summary')?.hidden).toBe(false);
      expect(selector?.querySelector('option[value="basics"]')).not.toBeNull();
      expect(selector?.querySelector('option[value="all"]')).not.toBeNull();
      if (!details || !selector) throw new Error('Library controls did not mount');
      details.open = true;
      details.dispatchEvent(new Event('toggle'));
      expect(details.open).toBe(true);
      selector.value = 'all';
      selector.dispatchEvent(new Event('change', { bubbles: true }));
      expect(onScope).toHaveBeenCalledExactlyOnceWith('all');
    } finally {
      render(null, root);
    }
  });
});
