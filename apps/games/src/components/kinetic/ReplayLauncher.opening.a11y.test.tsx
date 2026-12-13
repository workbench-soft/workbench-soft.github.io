// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayLauncher } from './ReplayLauncher.tsx';

const open = vi.fn<(capture: boolean) => void>();
const capture = () => document.querySelector<HTMLButtonElement>('#replay-capture')!;
const help = () => document.querySelector<HTMLOutputElement>('#replay-launch-help')!;
let original: HTMLButtonElement | null = null;

afterEach(() => render(null, document.body));

describe('Replay launcher while opening', () => {
  beforeEach(() => {
    open.mockClear();
    render(<ReplayLauncher reason="" opening={false} onOpen={open} locale="ru" />, document.body);
    document.querySelector<HTMLDetailsElement>('#replay-details')!.open = true;
    original = document.querySelector<HTMLButtonElement>('#replay-capture')!;
    original.focus();
    original.click();
    render(<ReplayLauncher reason="" opening onOpen={open} locale="ru" />, document.body);
  });

  it('preserves native focus while localized state changes', () => {
    expect(open).toHaveBeenCalledExactlyOnceWith(true);
    expect(capture()).toBe(original);
    expect(document.activeElement).toBe(original);
    expect(capture().getAttribute('aria-disabled')).toBe('true');
    expect(help().textContent).toBe('Открывается окно повторов…');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Replay launcher repeated opening', () => {
  beforeEach(() => {
    open.mockClear();
    render(<ReplayLauncher reason="" opening={false} onOpen={open} locale="ru" />, document.body);
    document.querySelector<HTMLDetailsElement>('#replay-details')!.open = true;
    document.querySelector<HTMLButtonElement>('#replay-capture')!.focus();
    document.querySelector<HTMLButtonElement>('#replay-capture')!.click();
    render(<ReplayLauncher reason="" opening onOpen={open} locale="ru" />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-open')!.click();
    document.querySelector<HTMLButtonElement>('#replay-capture')!.click();
  });

  it('prevents duplicate opening', () => {
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
