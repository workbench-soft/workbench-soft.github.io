// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';

const profileId = 'a'.repeat(32);
const revision = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const listingId = 'c'.repeat(64);
const client = {
  list: vi.fn<CommunityOwnerClient['list']>(async () => []),
  submit: vi.fn<CommunityOwnerClient['submit']>(async () => ({ listingId, state: 'pending' })),
  withdraw: vi.fn<CommunityOwnerClient['withdraw']>(async () => undefined),
};
function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}
afterEach(() => render(null, document.body));

describe('Community submission consent', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    expect(client.list).not.toHaveBeenCalled();
    document.querySelector('summary')?.click();
    button('Check community status')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Private — not submitted'));
    expect(button('Submit for community review')?.disabled).toBe(true);
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Submit for community review')?.disabled).toBe(false));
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
    button('Check community status')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Private — not submitted'));
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Submit for community review')?.disabled).toBe(false));
    button('Submit for community review')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Awaiting moderator review'));
    expect(client.submit).toHaveBeenCalledWith(profileId, revision.revisionId, expect.any(AbortSignal));
    expect(button('Withdraw community listing')?.disabled).toBe(true);
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Withdraw community listing')?.disabled).toBe(false));
    button('Withdraw community listing')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Withdrawn — not public'));
  });

  it('requires explicit consent for withdrawal', () => {
    expect(client.withdraw).toHaveBeenCalledWith(profileId, listingId, expect.any(AbortSignal));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
