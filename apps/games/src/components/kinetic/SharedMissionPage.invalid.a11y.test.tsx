// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SharedMissionPage } from './SharedMissionPage.tsx';
import type { CustomShareClient } from '../../kinetic/custom-share-client.ts';

const read = vi.fn<CustomShareClient['read']>();
const client = { read, issue: vi.fn<CustomShareClient['issue']>(), revoke: vi.fn<CustomShareClient['revoke']>() };
const invalid = 'Enter a valid mission link or access code.';

afterEach(() => {
  render(null, document.body);
  history.replaceState(null, '', '/');
});

describe('Invalid initial shared mission link', () => {
  beforeEach(async () => {
    read.mockClear();
    history.replaceState(null, '', '/games/kinetic-shared/#mission=invalid');
    render(<SharedMissionPage client={client} />, document.body);
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes(invalid)) throw new Error('No validation message yet');
    });
  });

  it('clears an invalid initial link without requesting a mission', () => {
    expect(location.hash).toBe('');
    expect(read).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Malformed shared mission fragment', () => {
  beforeEach(async () => {
    read.mockClear();
    history.replaceState(null, '', '/games/kinetic-shared/');
    render(<SharedMissionPage client={client} />, document.body);
    location.hash = 'mission=invalid';
    await vi.waitFor(() => {
      if (!String(document.body.textContent).includes(invalid)) throw new Error('No validation message yet');
    });
  });

  it('clears malformed fragments without requesting a mission', () => {
    expect(location.hash).toBe('');
    expect(document.querySelector<HTMLInputElement>('input[type="password"]')?.value).toBe('');
    expect(read).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
