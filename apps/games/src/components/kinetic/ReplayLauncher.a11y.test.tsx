// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReplayLauncher } from './ReplayLauncher.tsx';
import { replayCaptureText, replayLauncherCopy } from '../../kinetic/replay-launcher-copy.ts';

const capture = () => document.querySelector<HTMLButtonElement>('#replay-capture')!;
const library = () => document.querySelector<HTMLButtonElement>('#replay-open')!;
const help = () => document.querySelector<HTMLOutputElement>('#replay-launch-help')!;
const panel = () => document.querySelector<HTMLDetailsElement>('#replay-details')!;

afterEach(() => render(null, document.body));

describe('localized replay launcher', () => {
  it('explains disabled capture in Russian and retains the available library action', async () => {
    const open = vi.fn<(capture: boolean) => void>();
    render(
      <ReplayLauncher reason={replayCaptureText.pause} opening={false} onOpen={open} locale="ru-RU" />,
      document.body,
    );
    panel().open = true;
    expect(panel().lang).toBe('ru');
    expect(capture().textContent).toBe('Записать повтор');
    expect(capture().disabled).toBe(true);
    expect(capture().getAttribute('aria-describedby')).toBe(help().id);
    expect(help().textContent).toBe('Поставьте симуляцию на паузу, чтобы записать повтор.');
    capture().click();
    library().click();
    expect(open).toHaveBeenCalledExactlyOnceWith(false);
    await expect(document.body).toBeAccessible();
  });

  it('preserves native focus and prevents duplicate opening while localized state changes', async () => {
    const open = vi.fn<(capture: boolean) => void>();
    render(<ReplayLauncher reason="" opening={false} onOpen={open} locale="ru" />, document.body);
    panel().open = true;
    capture().focus();
    const original = capture();
    capture().click();
    expect(open).toHaveBeenCalledExactlyOnceWith(true);
    render(<ReplayLauncher reason="" opening onOpen={open} locale="ru" />, document.body);
    expect(capture()).toBe(original);
    expect(document.activeElement).toBe(original);
    expect(capture().getAttribute('aria-disabled')).toBe('true');
    expect(help().textContent).toBe('Открывается окно повторов…');
    library().click();
    capture().click();
    expect(open).toHaveBeenCalledTimes(1);
    await expect(document.body).toBeAccessible();
  });

  it('uses English for other locales and every capture restriction has a Russian translation', () => {
    const fallback = replayLauncherCopy('pt-BR');
    expect(fallback.lang).toBe('en');
    expect(fallback.title).toBe('Run replays');
    const ru = replayLauncherCopy('ru-RU');
    for (const reason of [
      replayCaptureText.reconnect,
      replayCaptureText.unavailable,
      replayCaptureText.pause,
      replayCaptureText.run,
      replayCaptureText.saving,
    ]) {
      expect(ru.reason(reason).text).not.toBe(reason);
      expect(ru.reason(reason).lang).toBe('ru');
    }
    expect(ru.reason('Future message')).toEqual({ text: 'Future message', lang: 'en' });
  });
});
