// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, room } from './guest-profile-test-fixture.ts';

const { api, onProfile } = guestProfileFixture();
afterEach(() => render(null, document.body));

describe('Guest profile expired on refresh', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    api.read.mockResolvedValue({ kind: 'active', profile });
    render(<GuestProfilePanel room={room} eligible={true} client={api} onProfile={onProfile} />, document.body);
    document.querySelector('details')!.open = true;
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent?.trim() !== 'Link or check this workshop') {
        throw new Error('Profile controls have not loaded');
      }
    });
    api.read.mockResolvedValue({ kind: 'expired' });
    document.querySelector<HTMLButtonElement>('details > button:last-of-type')!.click();
    await vi.waitFor(() => {
      if (document.querySelector('details > button:first-of-type')?.textContent?.trim() !== 'Clear expired profile session')
        throw new Error('Expired session controls have not loaded');
    });
  });

  it('removes profile achievements and controls when access expires', () => {
    expect(onProfile).toHaveBeenCalledWith(profile);
    expect(onProfile).toHaveBeenLastCalledWith(undefined);
    expect(document.body.textContent).not.toContain('Link or check this workshop');
    expect(document.body.textContent).not.toContain('verified profile completions');
    expect(document.querySelector('details > button:first-of-type')?.textContent?.trim()).toBe(
      'Clear expired profile session',
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
