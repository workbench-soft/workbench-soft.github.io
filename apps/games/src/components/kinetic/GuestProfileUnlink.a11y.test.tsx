// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestProfilePanel } from './GuestProfilePanel.tsx';
import { guestProfileFixture, profile, profileId, room } from './guest-profile-test-fixture.ts';
import { shown } from './dom-test-support.ts';

const { api, onProfile, state } = guestProfileFixture();
const summary = () =>
  Array.from(document.querySelectorAll('summary')).find((item) => item.textContent === 'Unlink this workshop');
const field = () => summary()?.parentElement?.querySelector('fieldset');
const confirm = () => field()?.querySelector('button');
afterEach(() => render(null, document.body));

describe('Workshop unlink confirmation', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    await vi.waitFor(() => {
      if (summary() === undefined) throw new Error('Missing summary()');
    });
    document.querySelector('details')!.open = true;
    summary()?.click();
  });

  it('requires explicit confirmation', () => {
    expect(confirm()?.disabled).toBe(true);
    expect(api.unlink).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Workshop unlink confirmed', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    state.current = { kind: 'active', profile };
    render(<GuestProfilePanel room={room} eligible client={api} onProfile={onProfile} />, document.body);
    await vi.waitFor(() => {
      if (summary() === undefined) throw new Error('Missing summary()');
    });
    document.querySelector('details')!.open = true;
    summary()?.click();
    field()?.querySelector<HTMLInputElement>('input')?.click();
    await vi.waitFor(() => {
      if (confirm()?.disabled !== false) throw new Error('Expected confirm()?.disabled to be false');
    });
    confirm()?.click();
    await vi.waitFor(() => {
      if (!shown('Workshop unlinked.')) throw new Error("Missing text 'Workshop unlinked.'");
    });
  });

  it('announces successful unlink', () => {
    expect(document.body.textContent).toContain('Workshop unlinked. Future credit delivery stopped.');
    expect(api.unlink).toHaveBeenCalledExactlyOnceWith(room, profileId);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
