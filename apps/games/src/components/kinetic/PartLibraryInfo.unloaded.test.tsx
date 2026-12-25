// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { updateFeedback } from '../../kinetic/feedback-ui.ts';
import { lazyContentCopy } from './lazy-content-copy.ts';
import { AboutWindow } from './part-about-lazy.ts';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

vi.mock('../../kinetic/feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
const press = () => act(async () => document.querySelector<HTMLButtonElement>('.part-about-trigger')!.click());

beforeEach(() => render(<PartLibraryInfo kind="ball" />, document.body));
afterEach(() => {
  vi.restoreAllMocks();
  render(null, document.body);
});

it('says when the window cannot load, stays usable and is accessible', async () => {
  vi.spyOn(AboutWindow, 'load').mockRejectedValue(Error('offline'));
  await press();
  expect(updateFeedback).toHaveBeenCalledWith('notice', lazyContentCopy().failed);
  expect(document.querySelector('.part-about-panel')).toBeNull();
  expect(document.querySelector('.part-about-trigger')?.getAttribute('aria-expanded')).toBe('false');
  await expect(document.body).toBeAccessible();
});
