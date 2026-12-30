import { expect, it } from 'vitest';
import { latest } from './kinetic-release.ts';
const release = (n: number) => ({
  tag_name: 'kinetic-v2026.12.31.' + n,
  draft: false,
  prerelease: false,
  assets: [{ name: 'Kinetic-2026.12.31.' + n + '-android.apk', size: 100, state: 'uploaded' }],
});
it('selects the newest complete signed channel by build number', () => {
  expect(latest([release(10), release(9)], 8)).toEqual({ version: '2026.12.31.10', size: 100 });
});
it('ignores other apps, stale releases, drafts and incomplete uploads', () => {
  expect(
    latest(
      [
        release(1),
        { ...release(2), tag_name: 'other' },
        { ...release(3), draft: true },
        { ...release(4), prerelease: true },
        { ...release(5), assets: [] },
      ],
      1,
    ),
  ).toBeUndefined();
});
