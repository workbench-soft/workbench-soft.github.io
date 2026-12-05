import { vi } from 'vitest';
import { documentV2AssetId } from './document-v2-asset';
import { sha256 } from './room-bytes';
import { v2Member } from './document-v2-fixture';
import type { DocumentV2Capability } from './document-v2-editor-types';

export function v2EditorAssetsFixture(overrides?: Partial<DocumentV2Capability>) {
  const assets = new Map<string, Uint8Array>();
  let revision: number | null = 1,
    drafts = 0;
  const stageAsset = vi.fn<DocumentV2Capability['stageAsset']>(async (input) => {
    const bytes = new Uint8Array(input.bytes);
    const digest = await documentV2AssetId(input, await sha256(bytes));
    assets.set(digest, bytes);
    return digest;
  });
  const readAsset = vi.fn<DocumentV2Capability['readAsset']>(async (digest) => {
    const bytes = assets.get(digest);
    if (!bytes) throw new Error('Immutable asset is unavailable.');
    return new Uint8Array(bytes);
  });
  const ensureAssets = vi.fn<DocumentV2Capability['ensureAssets']>(async (snapshot) => {
    for (const digest of snapshot.assets.keys())
      if (!assets.has(digest)) throw new Error('Immutable asset is unavailable.');
  });
  const preserveRejected = vi.fn<DocumentV2Capability['preserveRejected']>(async () => {});
  const capability: DocumentV2Capability = {
    memberId: () => v2Member,
    checkpoint: () => (revision === null ? null : { epoch: 1, revision }),
    trackDraft() {
      drafts++;
      let done = false;
      return () => {
        if (!done) {
          done = true;
          drafts--;
        }
      };
    },
    ensureAssets,
    readAsset,
    stageAsset,
    preserveRejected,
    ...overrides,
  };
  return {
    assets,
    capability,
    stageAsset,
    readAsset,
    ensureAssets,
    preserveRejected,
    drafts: () => drafts,
    revision: (value: number | null) => {
      revision = value;
    },
  };
}
