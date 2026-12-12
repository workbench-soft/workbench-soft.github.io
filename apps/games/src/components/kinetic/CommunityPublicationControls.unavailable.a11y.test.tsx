// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';

const profileId = 'a'.repeat(32);
const revision = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const list = vi.fn<CommunityOwnerClient['list']>(async () => []);
const client: CommunityOwnerClient = {
  list,
  submit: async () => {
    throw Error('Connection lost');
  },
  withdraw: async () => undefined,
};
function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}
afterEach(() => render(null, document.body));

describe('Disabled or uncertain community submission', () => {
  beforeEach(async () => {
    list.mockClear();
    list.mockResolvedValueOnce(undefined);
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
  });

  it('fails closed when the service is disabled or submission is uncertain', () => {
    expect(button('Submit for community review')).toBeUndefined();
    expect(button('Check community status')).toBeDefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
