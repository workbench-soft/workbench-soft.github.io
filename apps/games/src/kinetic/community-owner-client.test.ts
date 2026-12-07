import { describe, expect, it, vi } from 'vitest';
import { communityOwnerClient } from './community-owner-client.ts';

const profileId = 'a'.repeat(32);
const revisionId = 'b'.repeat(64);
const listingId = 'c'.repeat(64);
const signal = new AbortController().signal;
const summary = {
  listingId,
  revisionId,
  title: 'Catch',
  description: 'Catch the ball.',
  budget: 1,
  maxTicks: 900,
  kinds: ['ball', 'beam'],
};

describe('Community owner client', () => {
  it('checks status without mutating, bounds records and rejects private fields', async () => {
    const request = vi.fn<typeof fetch>();
    const api = communityOwnerClient(request);
    request.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await api.list(profileId, signal)).toBeUndefined();
    const item = { summary, state: 'pending' };
    request.mockResolvedValueOnce(Response.json({ listings: [item] }));
    expect(await api.list(profileId, signal)).toEqual([item]);
    expect(request.mock.calls[1][0]).toBe('/games/profile/kinetic/community-owner-list');
    expect(request.mock.calls[1][1]).toMatchObject({
      credentials: 'same-origin',
      body: JSON.stringify({ expectedProfileId: profileId }),
    });
    request.mockResolvedValueOnce(Response.json({ listings: [{ ...item, reference: [] }] }));
    await expect(api.list(profileId, signal)).rejects.toThrow('Invalid community publication status');
    request.mockResolvedValueOnce(Response.json({ listings: [item, item] }));
    await expect(api.list(profileId, signal)).rejects.toThrow('Invalid community publication status');
  });

  it('submits only the selected immutable revision and validates withdrawal receipts', async () => {
    const request = vi.fn<typeof fetch>();
    const api = communityOwnerClient(request);
    request.mockResolvedValueOnce(Response.json({ listingId, state: 'pending' }));
    expect(await api.submit(profileId, revisionId, signal)).toEqual({ listingId, state: 'pending' });
    expect(request.mock.calls[0][1]).toMatchObject({
      body: JSON.stringify({ expectedProfileId: profileId, revisionId }),
    });
    request.mockResolvedValueOnce(Response.json({ listingId, state: 'public', solution: [] }));
    await expect(api.submit(profileId, revisionId, signal)).rejects.toThrow('Invalid community submission receipt');
    request.mockResolvedValueOnce(Response.json({ withdrawn: true }));
    await api.withdraw(profileId, listingId, signal);
    expect(request.mock.calls[2][1]).toMatchObject({
      body: JSON.stringify({ expectedProfileId: profileId, listingId }),
    });
    request.mockResolvedValueOnce(new Response(null, { status: 409 }));
    await expect(api.withdraw(profileId, listingId, signal)).rejects.toThrow('Profile session changed');
  });
});
