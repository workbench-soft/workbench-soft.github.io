import { describe, expect, it, vi } from 'vitest';
import { customPublicationClient } from './custom-publication-client.ts';
import { readCustomPublicationFiles } from './custom-publication-files.ts';
import { customPublicationFixture, publicationFile } from './custom-publication-test-fixture.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

const profileId = 'a'.repeat(32);
const signal = new AbortController().signal;

describe('Custom mission publication client', () => {
  it('checks availability without sending mission files, then submits and verifies a matching server revision', async () => {
    const request = vi.fn<typeof fetch>();
    const client = customPublicationClient(request);
    request.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await client.available(profileId, signal)).toBe(false);
    expect(request.mock.calls[0][1]?.body).toBe(JSON.stringify({ expectedProfileId: profileId }));
    request.mockResolvedValueOnce(Response.json({ enabled: true, profileId }));
    expect(await client.available(profileId, signal)).toBe(true);
    const submission = customPublicationFixture();
    const challenge = submission.attempt.challenge;
    const revisionId = await digest(challenge);
    const revision = { schemaVersion: 1, revisionId, challenge };
    request.mockResolvedValueOnce(Response.json({ kind: 'stored', revision }, { status: 201 }));
    expect(await client.submit(profileId, submission, signal)).toEqual({ kind: 'stored', revisionId, title: 'Catch' });
    expect(request.mock.calls.at(-1)?.[1]).toMatchObject({
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      body: JSON.stringify({ expectedProfileId: profileId, submission }),
    });
    request.mockResolvedValueOnce(Response.json({ kind: 'stored', revision: { ...revision, solution: [] } }));
    await expect(client.submit(profileId, submission, signal)).rejects.toThrow('does not match');
    request.mockResolvedValueOnce(new Response(null, { status: 429 }));
    await expect(client.submit(profileId, submission, signal)).rejects.toThrow('Verification limit reached');
  });

  it('requires actual matching draft and attempt files before submission', async () => {
    const { draft, attempt } = customPublicationFixture();
    const file = publicationFile(draft, 'draft.json');
    expect(await readCustomPublicationFiles(file, publicationFile(attempt, 'attempt.json'))).toEqual({
      schemaVersion: 1,
      draft,
      attempt,
    });
    await expect(
      readCustomPublicationFiles(file, publicationFile(customPublicationFixture('Other').attempt, 'attempt.json')),
    ).rejects.toThrow('different mission revision');
    await expect(
      readCustomPublicationFiles(file, publicationFile(attempt.challenge, 'challenge.json')),
    ).rejects.toThrow('Invalid or unsupported player attempt.');
  });
});
