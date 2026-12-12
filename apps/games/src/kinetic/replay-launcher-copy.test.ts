import { expect, it } from 'vitest';
import { replayCaptureText, replayLauncherCopy } from './replay-launcher-copy.ts';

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
