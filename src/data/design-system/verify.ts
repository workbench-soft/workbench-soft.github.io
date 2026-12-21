import { createHash } from 'node:crypto';

export function verifySnapshot(contents: string, manifest: string) {
  const proof = JSON.parse(manifest);
  const snapshot = JSON.parse(contents);
  const digest = createHash('sha256').update(contents).digest('hex');
  if (
    proof.schemaVersion !== 1 ||
    snapshot.schemaVersion !== 1 ||
    !/^[a-f0-9]{40}$/.test(proof.sourceRevision) ||
    snapshot.sourceRevision !== proof.sourceRevision ||
    proof.files?.['public-design-docs.json'] !== digest
  ) {
    throw new Error('Design catalog snapshot does not match its manifest');
  }
  return snapshot;
}
