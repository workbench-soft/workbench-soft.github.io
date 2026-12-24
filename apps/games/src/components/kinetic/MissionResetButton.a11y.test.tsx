// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { MissionResetButton } from './MissionResetButton.tsx';

const confirm = vi.fn<() => boolean>();
const reset = vi.fn<() => void>();
const button = () => document.querySelector<HTMLButtonElement>('#reset-mission')!;

afterEach(() => {
  render(null, document.body);
  vi.unstubAllGlobals();
  confirm.mockReset();
  reset.mockClear();
});

describe('Mission reset cancelled', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', confirm.mockReturnValue(false));
    render(<MissionResetButton enabled onReset={reset} />, document.body);
    document.querySelector<HTMLButtonElement>('#reset-mission')!.click();
  });

  it('asks first and does not submit', () => {
    expect(confirm).toHaveBeenCalledOnce();
    expect(reset).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission reset confirmed', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', confirm.mockReturnValue(true));
    render(<MissionResetButton enabled onReset={reset} />, document.body);
    document.querySelector<HTMLButtonElement>('#reset-mission')!.click();
  });

  it('submits once', () => {
    expect(confirm).toHaveBeenCalledOnce();
    expect(reset).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission reset while busy', () => {
  beforeEach(() => {
    vi.stubGlobal('confirm', confirm.mockReturnValue(true));
    render(<MissionResetButton enabled={false} onReset={reset} />, document.body);
    document.querySelector<HTMLButtonElement>('#reset-mission')!.click();
  });

  it('neither asks nor submits', () => {
    expect(button().getAttribute('aria-disabled')).toBe('true');
    expect(confirm).not.toHaveBeenCalled();
    expect(reset).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
