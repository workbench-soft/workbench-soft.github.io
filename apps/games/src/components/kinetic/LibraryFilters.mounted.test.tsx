// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LibraryFilters } from './LibraryFilters.tsx';
import { defaultLibraryFilter } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';

const onScope = vi.fn<(next: LibraryScope) => void>();
const disclosure = () => document.querySelector<HTMLDetailsElement>('#library-options');
const collection = () => document.querySelector<HTMLSelectElement>('select[aria-label="Part collection"]');

afterEach(() => render(null, document.body));

describe('Collapsed native library options', () => {
  beforeEach(() => {
    onScope.mockClear();
    render(
      <LibraryFilters
        filter={defaultLibraryFilter}
        scope="basics"
        hasBasics={true}
        hasUnavailable={false}
        onFilter={() => {}}
        onScope={onScope}
      />,
      document.body,
    );
  });
  it('shows choices with the disclosure closed', () => {
    expect(disclosure()?.open).toBe(false);
    expect(document.querySelector('summary')?.hidden).toBe(false);
    expect(collection()?.querySelector('option[value="basics"]')).not.toBeNull();
    expect(collection()?.querySelector('option[value="all"]')).not.toBeNull();
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Expanded native library options', () => {
  beforeEach(() => {
    onScope.mockClear();
    render(
      <LibraryFilters
        filter={defaultLibraryFilter}
        scope="basics"
        hasBasics={true}
        hasUnavailable={false}
        onFilter={() => {}}
        onScope={onScope}
      />,
      document.body,
    );
    const details = disclosure();
    const input = collection();
    if (!details || !input) throw new Error('Library controls did not mount');
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    input.value = 'all';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  it('forwards native collection selection', () => {
    expect(disclosure()?.open).toBe(true);
    expect(onScope).toHaveBeenCalledExactlyOnceWith('all');
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
