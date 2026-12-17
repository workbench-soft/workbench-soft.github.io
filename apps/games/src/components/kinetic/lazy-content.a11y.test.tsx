// @vitest-environment jsdom
import { render, type ComponentType } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { lazyContent } from './lazy-content.tsx';

afterEach(() => {
  render(null, document.body);
});

type Download = () => Promise<ComponentType<{ name: string }>>;
const buttons = () => [...document.querySelectorAll('button')];

it('shows the wait, offers a retry after a failure and then the content', async () => {
  const download = vi
    .fn<Download>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(({ name }) => <h3>{name}</h3>);
  const close = vi.fn<() => void>();
  const { Content } = lazyContent(download);
  render(<Content name="Ready" onClose={close} />, document.body);
  expect(document.querySelector('output')?.textContent).toBe('Loading…');
  await vi.waitFor(() => expect(document.querySelector('[role=alert]')?.textContent).toContain('could not load'));
  await expect(document.body).toBeAccessible();
  buttons()[1]?.click();
  expect(close).toHaveBeenCalledOnce();
  buttons()[0]?.click();
  await vi.waitFor(() => expect(document.querySelector('h3')?.textContent).toBe('Ready'));
  render(null, document.body);
  render(<Content name="Again" />, document.body);
  expect(document.querySelector('h3')?.textContent).toBe('Again');
  expect(download).toHaveBeenCalledTimes(2);
});
