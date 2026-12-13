// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayLauncher } from './ReplayLauncher.tsx';
import { replayCaptureText } from '../../kinetic/replay-launcher-copy.ts';

const open = vi.fn<(capture: boolean) => void>();
const capture = () => document.querySelector<HTMLButtonElement>('#replay-capture')!;
const help = () => document.querySelector<HTMLOutputElement>('#replay-launch-help')!;
const panel = () => document.querySelector<HTMLDetailsElement>('#replay-details')!;

afterEach(() => render(null, document.body));

describe('Russian replay launcher with disabled capture', () => {
  beforeEach(() => {
    open.mockClear();
    render(
      <ReplayLauncher reason={replayCaptureText.pause} opening={false} onOpen={open} locale="ru-RU" />,
      document.body,
    );
    document.querySelector<HTMLDetailsElement>('#replay-details')!.open = true;
  });

  it('explains disabled capture in Russian', () => {
    expect(panel().lang).toBe('ru');
    expect(capture().textContent).toBe('Записать повтор');
    expect(capture().disabled).toBe(true);
    expect(capture().getAttribute('aria-describedby')).toBe(help().id);
    expect(help().textContent).toBe('Поставьте симуляцию на паузу, чтобы записать повтор.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay launcher actions with disabled capture', () => {
  beforeEach(() => {
    open.mockClear();
    render(
      <ReplayLauncher reason={replayCaptureText.pause} opening={false} onOpen={open} locale="ru-RU" />,
      document.body,
    );
    document.querySelector<HTMLDetailsElement>('#replay-details')!.open = true;
    document.querySelector<HTMLButtonElement>('#replay-capture')!.click();
    document.querySelector<HTMLButtonElement>('#replay-open')!.click();
  });

  it('retains the available library action', () => {
    expect(open).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
