import { describe, expect, it, vi } from 'vitest';
import en from './i18n/text/server/en.ts';
import ru from './i18n/text/server/ru.ts';
import { serverText, serverTextCode } from './server-text-copy.ts';

describe('Worker text in the person’s language', () => {
  it('maps a code to its translation', () => {
    expect(serverText(en.viewOnly, 'viewOnly', 'ru')).toBe(ru.viewOnly);
    expect(serverText(undefined, 'editPending', 'de')).toBe('Warte, bis die vorige Änderung fertig ist.');
  });

  it('maps known English text when no code arrives', () => {
    expect(serverTextCode('  ' + en.timeLimit + ' ')).toBe('timeLimit');
    expect(serverText(en.replayPause, undefined, 'ja')).toBe(
      'リプレイを記録する前にシミュレーションを一時停止してください。',
    );
    expect(serverText(en.historyPut, undefined, 'en')).toBe('Add part');
  });

  it('ignores an unknown code and keeps the text match', () => {
    expect(serverText(en.socketLimit, 'not-a-code', 'fr')).toBe('Limite de connexions de la salle atteinte.');
  });

  it('shows the translated fallback for unknown text and logs it', () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    expect(serverText('Edge error 1015', undefined, 'ko')).toBe('문제가 발생했습니다. 다시 시도하세요.');
    expect(serverText(undefined, undefined, 'en')).toBe(en.fallback);
    expect(debug).toHaveBeenCalledWith('Kinetic server text without a translation', 'Edge error 1015');
    debug.mockRestore();
  });
});

describe('Worker replay errors in the replay studio', () => {
  it('translates a Worker reason the launcher does not own', async () => {
    const { replayLauncherCopy } = await import('./replay-launcher-copy.ts');
    expect(replayLauncherCopy('ru').reason(en.replayNoCheckpoint)).toEqual({
      text: ru.replayNoCheckpoint,
      lang: 'ru',
    });
    expect(replayLauncherCopy('ru').reason('Unknown edge text')).toEqual({ text: 'Unknown edge text', lang: 'en' });
  });
});
