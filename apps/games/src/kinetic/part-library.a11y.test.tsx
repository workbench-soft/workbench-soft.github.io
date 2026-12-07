// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { render } from 'preact';
import { PartLibraryInfo } from '../components/kinetic/PartLibraryInfo.tsx';

const root = document.createElement('div');
afterEach(() => {
  render(null, root);
  root.remove();
});

it('is accessible', async () => {
  document.body.append(root);
  render(<PartLibraryInfo kind="ball" favorite={false} onFavorite={() => {}} />, root);
  await expect(document.body).toBeAccessible();
});
