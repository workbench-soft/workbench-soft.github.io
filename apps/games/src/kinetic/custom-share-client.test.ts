import { describe, expect, it, vi } from 'vitest';
import { customShareClient } from './custom-share-client.ts';
import { customShareCode, customShareLink } from './custom-share-address.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

const origin = 'https://games.example.test';
const profileId = 'a'.repeat(32);
const code = profileId + '.' + 'b'.repeat(64);
const signal = new AbortController().signal;

describe('Shared mission client', () => {
  it('keeps bearer capabilities in fragments and rejects foreign or ambiguous links', () => {
    const url = new URL(customShareLink(origin, code));
    expect(url.search).toBe('');
    expect(customShareCode(url.href, origin)).toBe(code);
    expect(customShareCode(code, origin)).toBe(code);
    expect(customShareCode(customShareLink('https://foreign.test', code), origin)).toBeUndefined();
    expect(customShareCode(url.href + '&mission=' + code, origin)).toBeUndefined();
  });

  it('issues and revokes only the selected revision and validates the response', async () => {
    const request = vi.fn<typeof fetch>();
    const client = customShareClient(request);
    const revisionId = 'c'.repeat(64);
    const expiresAt = Date.now() + 60_000;
    request.mockResolvedValueOnce(Response.json({ mode: 'player', revisionId, code, expiresAt }));
    expect(await client.issue(profileId, revisionId, signal)).toEqual({ code, expiresAt });
    expect(request.mock.calls[0][1]).toMatchObject({
      credentials: 'same-origin',
      body: JSON.stringify({ expectedProfileId: profileId, revisionId }),
    });
    request.mockResolvedValueOnce(Response.json({ revoked: true }));
    await client.revoke(profileId, revisionId, signal);
    expect(request.mock.calls[1][0]).toBe('/games/profile/kinetic/custom-revoke-share');
  });

  it('opens only the content-addressed challenge without guest cookies and rejects extra reference fields', async () => {
    const request = vi.fn<typeof fetch>();
    const client = customShareClient(request);
    const challenge = customAttemptFixture();
    const revisionId = await digest(challenge);
    const revision = { schemaVersion: 1, revisionId, challenge };
    request.mockResolvedValueOnce(Response.json({ mode: 'player', revision }));
    expect(await client.read(code, signal)).toEqual({ challenge, revisionId, mode: 'player' });
    expect(request.mock.calls[0][1]).toMatchObject({
      credentials: 'omit',
      method: 'POST',
      body: JSON.stringify({ code }),
      referrerPolicy: 'no-referrer',
    });
    request.mockResolvedValueOnce(Response.json({ mode: 'viewer', revision }));
    expect(await client.read(code, signal)).toEqual({ challenge, revisionId, mode: 'viewer' });
    request.mockResolvedValueOnce(Response.json({ mode: 'editor', revision }));
    expect(await client.read(code, signal)).toEqual({ challenge, revisionId, mode: 'editor' });
    request.mockResolvedValueOnce(Response.json({ mode: 'owner', revision }));
    await expect(client.read(code, signal)).rejects.toThrow('Invalid shared mission response');
    request.mockResolvedValueOnce(Response.json({ mode: 'player', revision: { ...revision, reference: [] } }));
    await expect(client.read(code, signal)).rejects.toThrow('Invalid shared mission revision');
  });
});
