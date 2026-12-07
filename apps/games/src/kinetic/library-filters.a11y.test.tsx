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

function auditScope(scope: LibraryScope) {
  describe('Library filters in ' + scope + ' scope', () => {
    beforeEach(() => {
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
    });

    it('is accessible', async () => {
      await expect(document.body).toBeAccessible();
    });
  });
}

auditScope('all');
auditScope('basics');
