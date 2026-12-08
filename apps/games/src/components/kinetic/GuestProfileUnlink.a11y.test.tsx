// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profileId, room } from './guest-profile-test-fixture.ts';

function summary() {
  return [...document.querySelectorAll('summary')].find((item) => item.textContent === 'Unlink this workshop');
}

afterEach(() => render(null, document.body));

describe('Workshop unlink confirmation', () => {
  it('requires explicit confirmation and announces successful unlink', async () => {
    const { api, onProfile } = guestProfileFixture();
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    await vi.waitFor(() => expect(summary()).toBeDefined());
    document.querySelector('details')!.open = true;
    summary()?.click();
    const field = summary()?.parentElement?.querySelector('fieldset');
    const button = field?.querySelector('button');
    expect(button?.disabled).toBe(true);
    expect(api.unlink).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    field?.querySelector<HTMLInputElement>('input')?.click();
    await vi.waitFor(() => expect(button?.disabled).toBe(false));
    button?.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('Workshop unlinked. Future credit delivery stopped.'),
    );
    expect(api.unlink).toHaveBeenCalledExactlyOnceWith(room, profileId);
    await expect(document.body).toBeAccessible();
  });
});
