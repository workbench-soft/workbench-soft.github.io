// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { PartLibraryInfo } from '../components/kinetic/PartLibraryInfo.tsx';

afterEach(() => render(null, document.body));

describe('Part library information', () => {
  beforeEach(() => {
    render(<PartLibraryInfo kind="ball" favorite={false} onFavorite={() => {}} />, document.body);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
