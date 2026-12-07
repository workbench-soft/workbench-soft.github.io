// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { PartLibraryInfo } from '../components/kinetic/PartLibraryInfo.tsx';

const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

describe('Part library information', () => {
  beforeEach(() => {
    document.body.append(root);
    render(<PartLibraryInfo kind="ball" favorite={false} onFavorite={() => {}} />, root);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
