// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { PartTile } from './PartTile.tsx';
import type { LibraryRow } from '../../kinetic/library-model.ts';

const row = { kind: 'ball', allowed: true, available: 1, label: 'Payload' } satisfies LibraryRow;
afterEach(() => render(null, document.body));

describe('Available part tile', () => {
  beforeEach(() => {
    render(
      <PartTile
        row={row}
        canEdit={true}
        visible={true}
        selected={false}
        favorite={false}
        onSelect={() => {}}
        onFavorite={() => {}}
      />,
      document.body,
    );
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
