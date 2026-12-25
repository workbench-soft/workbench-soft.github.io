// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { announceSaveStatus, SETTLE_MS } from './save-status-announce.ts';
import { saveLabels } from './save-status.ts';

type Status = keyof typeof saveLabels;
const region = () => document.getElementById('save-announcement')!.textContent;
const lasting: Status[] = ['saving', 'waiting', 'conflict', 'rejected', 'error', 'local-conflict', 'local-error'];

const page = '<main><h1>Workshop</h1><div id="save-announcement-panel"></div></main>';

describe('Save announcement during a quick save', () => {
  const changes = vi.fn<() => void>();

  beforeEach(() => {
    document.body.innerHTML = page;
    vi.useFakeTimers();
    announceSaveStatus(saveLabels.saved);
    vi.advanceTimersByTime(SETTLE_MS);
    new MutationObserver(changes).observe(document.body, { subtree: true, childList: true });
    announceSaveStatus(saveLabels.saving);
    vi.advanceTimersByTime(SETTLE_MS / 2);
    announceSaveStatus(saveLabels.saved);
    vi.advanceTimersByTime(SETTLE_MS);
    vi.useRealTimers();
  });

  it('stays silent', () => {
    expect(region()).toBe(saveLabels.saved);
    expect(changes).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Save announcement of a state that lasts', () => {
  let heard: (string | null)[];

  beforeEach(() => {
    document.body.innerHTML = page;
    vi.useFakeTimers();
    heard = lasting.map((status) => {
      announceSaveStatus(saveLabels[status]);
      vi.advanceTimersByTime(SETTLE_MS);
      return region();
    });
    vi.useRealTimers();
  });

  it('says each state', () => {
    expect(heard).toEqual(lasting.map((status) => saveLabels[status]));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
