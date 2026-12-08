import { describe, expect, it } from 'vitest';
import { CustomPublicationStore } from './machine-custom-publication-store.ts';
import { publicationFixture, PublicationMemory } from './machine-custom-publication-fixture.ts';
import { CUSTOM_REVISION_INDEX, referenceKey, revisionKey } from './machine-custom-publication-record.ts';

describe('Immutable custom revision storage', () => {
  it('atomically stores separated records, survives reconstruction and does not overwrite on retry', async () => {
    const memory = new PublicationMemory();
    const store = new CustomPublicationStore(memory);
    const input = publicationFixture();
    const result = await store.submit(input);
    expect(result.kind).toBe('stored');
    if (result.kind !== 'stored') throw Error('Expected stored revision');
    const id = result.revision.revisionId;
    expect(memory.entries.get(CUSTOM_REVISION_INDEX)).toEqual([id]);
    expect(memory.entries.get(referenceKey(id))).toMatchObject({ placed: input.attempt.placed });
    expect(memory.entries.get(revisionKey(id))).toEqual(result.revision);
    expect(await new CustomPublicationStore(memory).read(id)).toEqual(result.revision);
    expect(await store.submit(input)).toEqual({ kind: 'existing', revision: result.revision });
    expect(memory.writes).toBe(1);
    const next = await store.submit(publicationFixture('Edited title'));
    expect(next.kind).toBe('stored');
    if (next.kind !== 'stored') throw Error('Expected a distinct revision');
    expect(next.revision.revisionId).not.toBe(id);
    expect(await store.read(id)).toEqual(result.revision);
  });

  it('does not persist unsolved or failed writes and allows a retry', async () => {
    const memory = new PublicationMemory();
    const store = new CustomPublicationStore(memory);
    expect(await store.submit(publicationFixture('Miss', 270, 800))).toEqual({ kind: 'unsolved' });
    expect(memory.entries.size).toBe(0);
    memory.fail = true;
    await expect(store.submit(publicationFixture())).rejects.toThrow('Storage write failed');
    expect(memory.entries.size).toBe(0);
    memory.fail = false;
    expect(await store.submit(publicationFixture())).toMatchObject({ kind: 'stored' });
    expect(memory.writes).toBe(1);
  });

  it('bounds simultaneous verification and rejects a corrupted public record', async () => {
    const memory = new PublicationMemory();
    const store = new CustomPublicationStore(memory);
    const pending = store.submit(publicationFixture());
    await expect(store.submit(publicationFixture())).rejects.toThrow('Custom mission verification is busy.');
    const result = await pending;
    if (result.kind !== 'stored') throw Error('Expected stored revision');
    const { revisionId, challenge } = result.revision;
    memory.entries.set(revisionKey(revisionId), {
      ...result.revision,
      challenge: { ...challenge, level: { ...challenge.level, title: 'Corrupted' } },
    });
    await expect(store.read(revisionId)).rejects.toThrow('Invalid custom revision.');
  });
});
