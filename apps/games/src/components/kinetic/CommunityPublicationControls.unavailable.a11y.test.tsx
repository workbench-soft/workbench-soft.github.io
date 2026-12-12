// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommunityPublicationControls } from './CommunityPublicationControls.tsx';
import type { CommunityOwnerClient } from '../../kinetic/community-owner-client.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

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
afterEach(() => render(null, document.body));

describe('Disabled or uncertain community submission', () => {
  beforeEach(async () => {
    list.mockClear();
    list.mockResolvedValueOnce(undefined);
    render(<CommunityPublicationControls profileId={profileId} revision={revision} client={client} />, document.body);
    document.querySelector('summary')?.click();
    buttonNamed('Check community status')?.click();
    await vi.waitFor(() => {
      if (!shown('not enabled')) throw new Error("Missing text 'not enabled'");
    });
    if (buttonNamed('Submit for community review') !== undefined)
      throw new Error("Unexpected buttonNamed('Submit for community review')");
    buttonNamed('Refresh community status')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Submit for community review') === undefined)
        throw new Error("Missing buttonNamed('Submit for community review')");
    });
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Submit for community review')?.disabled !== false)
        throw new Error("Expected buttonNamed('Submit for community review')?.disabled to be false");
    });
    buttonNamed('Submit for community review')?.click();
    await vi.waitFor(() => {
      if (!shown('Connection lost')) throw new Error("Missing text 'Connection lost'");
    });
  });

  it('fails closed when the service is disabled or submission is uncertain', () => {
    expect(buttonNamed('Submit for community review')).toBeUndefined();
    expect(buttonNamed('Check community status')).toBeDefined();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
