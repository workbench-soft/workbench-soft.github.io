// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { LibraryFiltersView } from '../components/kinetic/LibraryFilters.tsx';
import { defaultLibraryFilter } from './library-model.ts';
import type { LibraryScope } from './library-preferences.ts';

const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

function renderScope(scope: LibraryScope) {
  document.body.append(root);
  render(
    <LibraryFiltersView
      filter={defaultLibraryFilter}
      scope={scope}
      hasUnavailable={true}
      hasBasics={true}
      onFilter={() => {}}
      onScope={() => {}}
      expanded={false}
      setExpanded={() => {}}
    />,
    root,
  );
}

describe('Library filters in all scope', () => {
  beforeEach(() => renderScope('all'));
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Library filters in basics scope', () => {
  beforeEach(() => renderScope('basics'));
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
