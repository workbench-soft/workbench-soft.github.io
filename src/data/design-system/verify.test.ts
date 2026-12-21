import { describe, expect, test } from 'vitest';
import contents from './vendor/public-design-docs.json?raw';
import manifest from './vendor/public-design-docs.manifest.json?raw';
import { verifySnapshot } from './verify';

describe('reviewed design catalog', () => {
  test('matches the approved source revision and checksum', () => {
    expect(verifySnapshot(contents, manifest).sourceRevision).toBe(JSON.parse(manifest).sourceRevision);
  });

  test('rejects edits and mismatched revisions', () => {
    expect(() => verifySnapshot(contents + '\n', manifest)).toThrow(/does not match/);
    const otherRevision = { ...JSON.parse(manifest), sourceRevision: '0'.repeat(40) };
    expect(() => verifySnapshot(contents, JSON.stringify(otherRevision))).toThrow(/does not match/);
  });
});
