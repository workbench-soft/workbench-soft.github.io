// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { MissionResetButton } from './MissionResetButton.tsx';

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
});

it('requires confirmation and does not submit when cancelled or busy', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const reset = vi.fn<() => void>();
  render(<MissionResetButton enabled onReset={reset} />, document.body);
  const button = document.querySelector<HTMLButtonElement>('#reset-mission')!;
  await expect(document.body).toBeAccessible();
  button.click();
  expect(confirm).toHaveBeenCalledOnce();
  expect(reset).not.toHaveBeenCalled();
  confirm.mockReturnValue(true);
  button.click();
  expect(reset).toHaveBeenCalledOnce();
  render(<MissionResetButton enabled={false} onReset={reset} />, document.body);
  button.click();
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(reset).toHaveBeenCalledOnce();
  await expect(document.body).toBeAccessible();
});
