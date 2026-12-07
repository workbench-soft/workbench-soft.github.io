// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';

const profileId = 'a'.repeat(32);
const revision = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const listingId = 'c'.repeat(64);

function fixture() {
  return {
    list: vi.fn<CommunityOwnerClient['list']>().mockResolvedValue([]),
    submit: vi.fn<CommunityOwnerClient['submit']>().mockResolvedValue({ listingId, state: 'pending' }),
    withdraw: vi.fn<CommunityOwnerClient['withdraw']>().mockResolvedValue(undefined),
  };
}

function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}

afterEach(() => render(null, document.body));

describe('Community publication controls', () => {
  it('requires explicit consent for submission and withdrawal', async () => {
    const client = fixture();
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    expect(client.list).not.toHaveBeenCalled();
    document.querySelector('summary')?.click();
    button('Check community status')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Private — not submitted'));
    const submit = button('Submit for community review')!;
    expect(submit.disabled).toBe(true);
    expect(client.submit).not.toHaveBeenCalled();
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(submit.disabled).toBe(false));
    await expect(document.body).toBeAccessible();
    submit.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Awaiting moderator review'));
    expect(client.submit).toHaveBeenCalledWith(profileId, revision.revisionId, expect.any(AbortSignal));
    const withdraw = button('Withdraw community listing')!;
    expect(withdraw.disabled).toBe(true);
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(withdraw.disabled).toBe(false));
    withdraw.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Withdrawn — not public'));
    expect(client.withdraw).toHaveBeenCalledWith(profileId, listingId, expect.any(AbortSignal));
    await expect(document.body).toBeAccessible();
  });

  it('fails closed when the service is disabled or submission is uncertain', async () => {
    const client = fixture();
    client.list.mockResolvedValueOnce(undefined).mockResolvedValueOnce([]);
    client.submit.mockRejectedValueOnce(Error('Connection lost'));
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    document.querySelector('summary')?.click();
    button('Check community status')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('not enabled'));
    expect(button('Submit for community review')).toBeUndefined();
    button('Refresh community status')?.click();
    await vi.waitFor(() => expect(button('Submit for community review')).toBeDefined());
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => expect(button('Submit for community review')?.disabled).toBe(false));
    button('Submit for community review')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Connection lost'));
    expect(button('Submit for community review')).toBeUndefined();
    expect(button('Check community status')).toBeDefined();
    await expect(document.body).toBeAccessible();
  });
});
