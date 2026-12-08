// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const first = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const second = 'a'.repeat(32) + '.' + 'd'.repeat(64);
const revisionId = 'c'.repeat(64);
const challenge = customAttemptFixture();
const viewer = { challenge, revisionId, mode: 'viewer' as const };
const player = { challenge, revisionId, mode: 'player' as const };

function fixture(read: CustomShareClient['read']): CustomShareClient {
  return { read, issue: vi.fn<CustomShareClient['issue']>(), revoke: vi.fn<CustomShareClient['revoke']>() };
}

function submit() {
  document.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

async function navigate(code: string) {
  location.hash = 'mission=' + code;
  await vi.waitFor(() => {
    expect(location.hash).toBe('');
    expect(document.querySelector<HTMLInputElement>('input[type="password"]')?.value).toBe(code);
  });
}

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Shared mission same-document navigation', () => {
  it('opens a different role in the same tab only after explicit activation', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    const read = vi.fn<CustomShareClient['read']>().mockResolvedValueOnce(viewer).mockResolvedValueOnce(player);
    render(<SharedMissionPage client={fixture(read)} />, document.body);
    await vi.waitFor(() => expect(location.hash).toBe(''));
    submit();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Read-only mission'));
    await navigate(second);
    expect(read).toHaveBeenCalledTimes(1);
    expect(document.body.textContent).not.toContain('Read-only mission');
    await expect(document.body).toBeAccessible();
    submit();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 0 / 1'));
    expect(read).toHaveBeenLastCalledWith(second, expect.any(AbortSignal));
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('aborts a pending read and ignores its late result after a new link', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + first);
    let finish!: (result: typeof viewer) => void;
    const pending = new Promise<typeof viewer>((resolve) => {
      finish = resolve;
    });
    const read = vi.fn<CustomShareClient['read']>().mockReturnValueOnce(pending).mockResolvedValueOnce(player);
    render(<SharedMissionPage client={fixture(read)} />, document.body);
    await vi.waitFor(() => expect(location.hash).toBe(''));
    submit();
    await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(1));
    await navigate(second);
    expect(read.mock.calls[0][1].aborted).toBe(true);
    finish(viewer);
    await pending;
    expect(document.querySelector('form')).not.toBeNull();
    expect(read).toHaveBeenCalledTimes(1);
    submit();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Parts used: 0 / 1'));
    expect(read).toHaveBeenLastCalledWith(second, expect.any(AbortSignal));
  });

  it('clears an invalid initial link without requesting a mission', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=invalid');
    const read = vi.fn<CustomShareClient['read']>();
    render(<SharedMissionPage client={fixture(read)} />, document.body);
    await vi.waitFor(() => expect(document.body.textContent).toContain('Enter a valid mission link or access code.'));
    expect(location.hash).toBe('');
    expect(read).not.toHaveBeenCalled();
  });

  it('clears malformed fragments without requesting a mission', async () => {
    history.replaceState(null, '', '/games/kinetic-shared/');
    const read = vi.fn<CustomShareClient['read']>();
    render(<SharedMissionPage client={fixture(read)} />, document.body);
    location.hash = 'mission=invalid';
    await vi.waitFor(() => expect(document.body.textContent).toContain('Enter a valid mission link or access code.'));
    expect(location.hash).toBe('');
    expect(document.querySelector<HTMLInputElement>('input[type="password"]')?.value).toBe('');
    expect(read).not.toHaveBeenCalled();
  });
});
