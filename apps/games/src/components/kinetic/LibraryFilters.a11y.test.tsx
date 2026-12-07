// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { LibraryFiltersView } from './LibraryFilters.tsx';
import { defaultLibraryFilter } from '../../kinetic/library-model.ts';

afterEach(() => render(null, document.body));

describe('All-parts filter', () => {
  beforeEach(() => {
    render(
      <LibraryFiltersView
        filter={defaultLibraryFilter}
        scope="all"
        hasUnavailable={true}
        hasBasics={true}
        onFilter={() => {}}
        onScope={() => {}}
        expanded={false}
        setExpanded={() => {}}
      />,
      document.body,
    );
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Basic-parts filter', () => {
  beforeEach(() => {
    render(
      <LibraryFiltersView
        filter={defaultLibraryFilter}
        scope="basics"
        hasUnavailable={true}
        hasBasics={true}
        onFilter={() => {}}
        onScope={() => {}}
        expanded={false}
        setExpanded={() => {}}
      />,
      document.body,
    );
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
