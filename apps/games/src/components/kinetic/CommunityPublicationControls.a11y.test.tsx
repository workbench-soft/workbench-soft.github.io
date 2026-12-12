// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const profileId = 'a'.repeat(32);
const revision = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const listingId = 'c'.repeat(64);
const client = {
  list: vi.fn<CommunityOwnerClient['list']>(async () => []),
  submit: vi.fn<CommunityOwnerClient['submit']>(async () => ({ listingId, state: 'pending' })),
  withdraw: vi.fn<CommunityOwnerClient['withdraw']>(async () => undefined),
};
afterEach(() => render(null, document.body));

describe('Community submission consent', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    if (client.list.mock.calls.length !== 0) throw new Error('Unexpected call of client.list');
    document.querySelector('summary')?.click();
    buttonNamed('Check community status')?.click();
    await vi.waitFor(() => {
      if (!shown('Private — not submitted')) throw new Error("Missing text 'Private — not submitted'");
    });
    if (buttonNamed('Submit for community review')?.disabled !== true)
      throw new Error("Expected buttonNamed('Submit for community review')?.disabled to be true");
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Submit for community review')?.disabled !== false)
        throw new Error("Expected buttonNamed('Submit for community review')?.disabled to be false");
    });
  });

  it('requires explicit consent before submission', () => {
    expect(client.submit).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Community submission and withdrawal', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Check community status')?.click();
    await vi.waitFor(() => {
      if (!shown('Private — not submitted')) throw new Error("Missing text 'Private — not submitted'");
    });
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Submit for community review')?.disabled !== false)
        throw new Error("Expected buttonNamed('Submit for community review')?.disabled to be false");
    });
    buttonNamed('Submit for community review')?.click();
    await vi.waitFor(() => {
      if (!shown('Awaiting moderator review')) throw new Error("Missing text 'Awaiting moderator review'");
    });
    if (buttonNamed('Withdraw community listing')?.disabled !== true)
      throw new Error("Expected buttonNamed('Withdraw community listing')?.disabled to be true");
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Withdraw community listing')?.disabled !== false)
        throw new Error("Expected buttonNamed('Withdraw community listing')?.disabled to be false");
    });
    buttonNamed('Withdraw community listing')?.click();
    await vi.waitFor(() => {
      if (!shown('Withdrawn — not public')) throw new Error("Missing text 'Withdrawn — not public'");
    });
  });

  it('requires explicit consent for withdrawal', () => {
    expect(client.submit).toHaveBeenCalledWith(profileId, revision.revisionId, expect.any(AbortSignal));
    expect(client.withdraw).toHaveBeenCalledWith(profileId, listingId, expect.any(AbortSignal));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
