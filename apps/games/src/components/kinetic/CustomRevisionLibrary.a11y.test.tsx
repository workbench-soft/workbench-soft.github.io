// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomRevisionLibrary } from './CustomRevisionLibrary.tsx';
import type { CustomRevisionClient } from '../../kinetic/custom-revision-client.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';

const profileId = 'a'.repeat(32);
const first = { revisionId: 'b'.repeat(64), title: 'Catch', description: 'Catch the ball.', budget: 1 };
const second = { ...first, revisionId: 'c'.repeat(64), title: 'Launch' };

function button(label: string) {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}

afterEach(() => render(null, document.body));

describe('Verified private mission library UI', () => {
  it('loads on demand and selects the exact saved revision for sharing without typing IDs', async () => {
    const client: CustomRevisionClient = {
      list: vi.fn<CustomRevisionClient['list']>().mockResolvedValue([first, second]),
      read: vi.fn<CustomRevisionClient['read']>().mockResolvedValue(customAttemptFixture()),
    };
    const shareClient: CustomShareClient = {
      issue: vi.fn<CustomShareClient['issue']>().mockResolvedValue({
        code: profileId + '.' + 'd'.repeat(64),
        expiresAt: Date.now() + 60_000,
      }),
      revoke: vi.fn<CustomShareClient['revoke']>().mockResolvedValue(undefined),
      read: vi.fn<CustomShareClient['read']>(),
    };
    render(<CustomRevisionLibrary profileId={profileId} client={client} shareClient={shareClient} />, document.body);
    expect(client.list).not.toHaveBeenCalled();
    document.querySelector('summary')?.click();
    button('Load saved revisions')?.click();
    await vi.waitFor(() => expect(document.querySelector('select')?.value).toBe(first.revisionId));
    const select = document.querySelector('select')!;
    select.value = second.revisionId;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(document.querySelector('h4')?.textContent).toBe('Launch'));
    const disclosure = button('Manage mission sharing')!;
    const controls = document.getElementById(disclosure.getAttribute('aria-controls')!)!;
    expect(disclosure.getAttribute('aria-expanded')).toBe('false');
    expect(controls.hidden).toBe(true);
    disclosure.click();
    await vi.waitFor(() => expect(disclosure.getAttribute('aria-expanded')).toBe('true'));
    expect(controls.hidden).toBe(false);
    await expect(document.body).toBeAccessible();
    const mode = controls.querySelector('select')!;
    mode.value = 'viewer';
    mode.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(button('Generate or replace viewer link')).toBeDefined());
    disclosure.click();
    await vi.waitFor(() => expect(controls.hidden).toBe(true));
    disclosure.click();
    await vi.waitFor(() => expect(controls.hidden).toBe(false));
    expect(mode.value).toBe('viewer');
    expect(shareClient.issue).not.toHaveBeenCalled();
    mode.value = 'player';
    mode.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(button('Generate or replace player link')).toBeDefined());
    button('Generate or replace player link')?.click();
    await vi.waitFor(() =>
      expect(shareClient.issue).toHaveBeenCalledWith(profileId, second.revisionId, expect.any(AbortSignal)),
    );
    await expect(document.body).toBeAccessible();
  });

  it('reports errors and supports retry to an empty state', async () => {
    const client: CustomRevisionClient = {
      list: vi.fn<CustomRevisionClient['list']>().mockRejectedValueOnce(Error('Unavailable')).mockResolvedValueOnce([]),
      read: vi.fn<CustomRevisionClient['read']>(),
    };
    render(<CustomRevisionLibrary profileId={profileId} client={client} />, document.body);
    document.querySelector('summary')?.click();
    button('Load saved revisions')?.click();
    await vi.waitFor(() => expect(document.querySelector('output')?.textContent).toBe('Unavailable'));
    button('Load saved revisions')?.click();
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toContain('No verified private missions'),
    );
    expect(document.querySelector('select')).toBeNull();
    await expect(document.body).toBeAccessible();
  });
});
