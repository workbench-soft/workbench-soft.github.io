// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lazyContentCopy } from './lazy-content-copy.ts';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

const failed = lazyContentCopy().failed;
const updateFeedback = vi.hoisted(() => vi.fn<(id: string, value: string) => void>());
vi.mock('../../kinetic/feedback-ui.ts', () => ({ updateFeedback }));
vi.mock('./part-about-lazy.ts', () => ({
  AboutWindow: { load: () => Promise.reject(new Error('offline')) },
  AboutDetail: {},
}));

afterEach(() => {
  updateFeedback.mockClear();
  render(null, document.body);
});

describe('Part library information when its window cannot load', () => {
  beforeEach(async () => {
    render(<PartLibraryInfo kind="ball" />, document.body);
    await act(() => document.querySelector<HTMLButtonElement>('.part-about-trigger')!.click());
    await vi.waitFor(() => {
      if (!updateFeedback.mock.calls.length) throw new Error('The failed load was not reported');
    });
  });

  it('says so and stays usable', () => {
    expect(updateFeedback).toHaveBeenCalledWith('notice', failed);
    expect(document.querySelector('.part-about-panel')).toBeNull();
    expect(document.querySelector('.part-about-trigger')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
