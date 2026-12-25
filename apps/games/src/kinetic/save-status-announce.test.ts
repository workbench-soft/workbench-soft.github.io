// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { announceSaveStatus, SETTLE_MS } from './save-status-announce.ts';
import { saveLabels, saveStatusText } from './save-status.ts';

const region = () => document.getElementById('save-announcement')!.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<output id="save-announcement"></output>';
});
afterEach(() => vi.useRealTimers());

it('stays silent during a quick save', () => {
  announceSaveStatus(saveLabels.saved);
  vi.advanceTimersByTime(SETTLE_MS);
  const changes = vi.fn<() => void>();
  new MutationObserver(changes).observe(document.body, { subtree: true, childList: true });
  announceSaveStatus(saveLabels.saving);
  vi.advanceTimersByTime(SETTLE_MS / 2);
  announceSaveStatus(saveLabels.saved);
  vi.advanceTimersByTime(SETTLE_MS);
  expect(region()).toBe(saveLabels.saved);
  expect(changes).not.toHaveBeenCalled();
});

it.each(['saving', 'waiting', 'conflict', 'rejected', 'error', 'local-conflict', 'local-error'] as const)(
  'announces a %s state that lasts',
  (status) => {
    announceSaveStatus(saveLabels[status]);
    vi.advanceTimersByTime(SETTLE_MS);
    expect(region()).toBe(saveLabels[status]);
  },
);

it('names the edits that wait to be sent', () => {
  expect(saveStatusText('waiting', 2)).toBe(saveLabels.waiting + ' 2 edits waiting to send.');
  expect(saveStatusText('saved', 0)).toBe(saveLabels.saved);
});
