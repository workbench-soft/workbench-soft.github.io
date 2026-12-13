import assert from 'node:assert/strict';
import test from 'node:test';
import { awaitingReleaseAssets, releasesToPrune, type Release } from './app-release-retention.ts';

function release(tag: string, names: string[], overrides: Partial<Release> = {}): Release {
  return {
    id: 1,
    tag_name: tag,
    draft: false,
    prerelease: false,
    published_at: '2026-12-01T00:00:00Z',
    assets: names.map((name) => ({ name, size: 1024, state: 'uploaded' })),
    ...overrides,
  };
}

test('keeps the highest numeric version separately for each prefix', () => {
  const result = releasesToPrune([
    release('lumiere-v2026.12.10.9', ['Lumiere-2026.12.10.9.apk']),
    release('lumiere-v2026.12.10.10', ['Lumiere-2026.12.10.10.apk']),
    release('lumiere-webos-v2026.1210.8', ['Lumiere.ipk']),
    release('lumiere-webos-v2026.1210.10', ['Lumiere.ipk']),
    release('lumiere-webos-latest', ['Lumiere.ipk']),
  ]);
  assert.deepEqual(
    result.map(({ latest, old }) => [latest.tag, old.map((entry) => entry.tag)]),
    [
      ['lumiere-v2026.12.10.10', ['lumiere-v2026.12.10.9']],
      ['lumiere-webos-v2026.1210.10', ['lumiere-webos-v2026.1210.8']],
    ],
  );
});

test('keeps existing downloads when the newest release is missing a platform asset', () => {
  const old = release('player-v0.1.9', ['Player-0.1.9-x64.exe', 'Player-0.1.9-arm64.dmg']);
  const latest = release('player-v0.1.10', ['Player-0.1.10-x64.exe']);
  assert.deepEqual(releasesToPrune([old, latest]), []);
});

test('waits for active uploads and ignores drafts and prereleases', () => {
  const old = release('player-v0.1.8', ['Player.exe']);
  const current = release('player-v0.1.9', ['Player.exe'], {
    assets: [{ name: 'Player.exe', state: 'starter', size: 0 }],
  });
  const draft = release('player-v0.1.10', ['Player.exe'], { draft: true });
  const preview = release('player-v0.1.11', ['Player.exe'], { prerelease: true });
  assert.deepEqual(releasesToPrune([old, current, draft, preview]), []);
  assert.deepEqual(
    releasesToPrune([old, release(current.tag_name, ['Player.exe']), draft, preview])[0]?.old.map((entry) => entry.tag),
    [old.tag_name],
  );
});

test('waits for a newly published tag to carry the replacement assets', () => {
  const old = release('player-v0.1.9', ['Player.exe', 'latest.yml']);
  const tag = 'player-v0.1.10';
  const partial = [old, release(tag, ['Player.exe'])];
  assert.equal(awaitingReleaseAssets([old], [], tag), true);
  assert.equal(awaitingReleaseAssets(partial, releasesToPrune(partial), tag), true);
  const complete = [old, release(tag, ['Player.exe', 'latest.yml'])];
  assert.equal(awaitingReleaseAssets(complete, releasesToPrune(complete), tag), false);
  assert.equal(awaitingReleaseAssets(partial, releasesToPrune(partial), 'another-v0.1.10'), false);
});
