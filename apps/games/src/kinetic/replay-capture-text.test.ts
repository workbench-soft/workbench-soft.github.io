import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { replayStudioCopy } from './replay-studio-copy.ts';

// The English errors `replay-capture.ts` rejects with; the studio shows them through its catalogue.
const CAPTURE_ERRORS = [
  'Replay capture cancelled.',
  'Replay capture timed out. Reconnect and try again.',
  'Connection interrupted. Reconnect and capture again.',
  'Connection interrupted. Capture the replay again after reconnecting.',
];

describe('replay capture errors', () => {
  it('keeps the English text in English', () => {
    for (const error of CAPTURE_ERRORS) expect(replayStudioCopy('en').message(error).text).toBe(error);
  });

  it('shows each capture error in every other language', () => {
    for (const lang of KINETIC_LANGS.filter((code) => code !== 'en'))
      for (const error of CAPTURE_ERRORS) {
        const shown = replayStudioCopy(lang).message(error);
        expect(shown.lang).toBe(lang);
        expect(shown.text).not.toBe(error);
      }
  });
});
