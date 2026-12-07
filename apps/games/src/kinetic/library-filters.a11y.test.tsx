// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { render } from 'preact';
import { LibraryFiltersView } from '../components/kinetic/LibraryFilters.tsx';
import { defaultLibraryFilter } from './library-model.ts';

const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

it.each(['all', 'basics'] as const)('is accessible in %s scope', async (scope) => {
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
  await expect(document.body).toBeAccessible();
});
