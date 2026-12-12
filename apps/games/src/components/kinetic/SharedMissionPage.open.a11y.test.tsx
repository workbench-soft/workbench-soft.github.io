// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const code = 'a'.repeat(32) + '.' + 'b'.repeat(64);
const revisionId = 'c'.repeat(64);
const challenge = customAttemptFixture();
const client = (mode: 'player' | 'viewer') => ({
  issue: vi.fn<CustomShareClient['issue']>(),
  revoke: vi.fn<CustomShareClient['revoke']>(),
  read: vi.fn<CustomShareClient['read']>().mockResolvedValue({ challenge, revisionId, mode }),
});
const viewer = client('viewer');
const player = client('player');

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Viewer shared mission', () => {
  beforeEach(async () => {
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    render(<SharedMissionPage client={viewer} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes('Read-only mission')) throw new Error('Not open yet');
    });
  });

  it('opens viewer access without construction, testing or saving controls', () => {
    expect(document.body.textContent).not.toContain('Test construction');
    expect(document.body.textContent).not.toContain('Save attempt checkpoint');
    expect(document.querySelector('svg')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Shared mission link before opening', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    render(<SharedMissionPage client={player} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
  });

  it('removes the fragment secret and waits for an explicit open', () => {
    expect(player.read).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Opened shared player mission', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=' + code);
    render(<SharedMissionPage client={player} />, document.body);
    await vi.waitFor(() => {
      if (location.hash !== '') throw new Error('The link secret is still in the address');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (document.querySelector('h3')?.textContent !== challenge.level.title) throw new Error('Not open yet');
    });
  });

  it('launches the normal player', () => {
    expect(player.read).toHaveBeenCalledWith(code, expect.any(AbortSignal));
    expect(document.body.textContent).toContain('Parts used: 0 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
