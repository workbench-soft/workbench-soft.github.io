// Transparent v2 attachment for presence-only browser checks; no provider or artwork writes.
import * as Y from 'yjs';
import { v2Document, v2Member } from '../src/paint/collaboration/document-v2-fixture.ts';

export function createPresenceDocument(encoded) {
  const doc = encoded ? new Y.Doc() : v2Document(960, 600);
  if (encoded) Y.applyUpdate(doc, new Uint8Array(encoded), 'test-authority');
  const unavailable = async () => {
    throw new Error('Presence-only checks cannot stage or load artwork assets.');
  };
  return {
    doc,
    documentV2: {
      memberId: () => v2Member,
      checkpoint: () => ({ epoch: 1, revision: 1 }),
      async ensureAssets(snapshot) {
        if (snapshot.assets.size) throw new Error('Presence-only document must remain transparent.');
      },
      readAsset: unavailable,
      stageAsset: unavailable,
      preserveRejected: unavailable,
    },
  };
}
