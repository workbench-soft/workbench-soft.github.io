// @vitest-environment jsdom
import { render, type ComponentType } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lazyContent } from './lazy-content.tsx';

type Loaded = ComponentType<{ name: string }>;
const Title: Loaded = ({ name }) => <h3>{name}</h3>;
const download = vi.fn<() => Promise<Loaded>>();
const close = vi.fn<() => void>();
function present(selector: string) {
  if (!document.querySelector(selector)) throw new Error(selector + ' is missing');
}
let waiting: string | null | undefined;

afterEach(() => {
  render(null, document.body);
  download.mockReset();
  close.mockClear();
});

describe('Lazy content after a failed download', () => {
  beforeEach(async () => {
    download.mockRejectedValueOnce(new Error('offline'));
    const { Content } = lazyContent(download);
    render(<Content name="Ready" onClose={close} />, document.body);
    waiting = document.querySelector('output')?.textContent;
    await vi.waitFor(() => present('[role=alert]'));
    document.querySelectorAll('button')[1]!.click();
  });

  it('shows the wait, then the failure with a way to close', () => {
    expect(waiting).toBe('Loading…');
    expect(document.querySelector('[role=alert]')?.textContent).toContain('could not load');
    expect(close).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Lazy content after a retry', () => {
  beforeEach(async () => {
    download.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(Title);
    const { Content } = lazyContent(download);
    render(<Content name="Ready" onClose={close} />, document.body);
    await vi.waitFor(() => present('[role=alert]'));
    document.querySelectorAll('button')[0]!.click();
    await vi.waitFor(() => present('h3'));
  });

  it('shows the content', () => {
    expect(document.querySelector('h3')?.textContent).toBe('Ready');
    expect(download).toHaveBeenCalledTimes(2);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Lazy content opened again', () => {
  beforeEach(async () => {
    download.mockResolvedValueOnce(Title);
    const { Content } = lazyContent(download);
    render(<Content name="Ready" />, document.body);
    await vi.waitFor(() => present('h3'));
    render(null, document.body);
    render(<Content name="Again" />, document.body);
  });

  it('appears at once without another download', () => {
    expect(document.querySelector('h3')?.textContent).toBe('Again');
    expect(download).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
