import { afterEach, describe, expect, it } from 'vitest';
import { repeatPlacement, setRepeatPlacement } from './placement-mode.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { placementModeCopy } from './placement-mode-copy.ts';

afterEach(() => {
  tutorialLibrary.value = undefined;
});

describe('Local placement preference', () => {
  it('defaults to repeating in existing projects and does not share choices across editors', () => {
    const a = { room: 'same-room', level: -1 };
    const b = { ...a };
    expect(repeatPlacement(a)).toBe(true);
    setRepeatPlacement(a, false);
    expect(repeatPlacement(a)).toBe(false);
    expect(repeatPlacement(b)).toBe(true);
    setRepeatPlacement(a, true);
    expect(repeatPlacement(a)).toBe(true);
  });

  it('keeps campaign and guided practice placement behavior unchanged', () => {
    const s = { room: 'practice', level: -1 };
    setRepeatPlacement(s, false);
    tutorialLibrary.value = { room: s.room, kinds: ['beam'] };
    expect(repeatPlacement(s)).toBe(true);
    tutorialLibrary.value = undefined;
    s.level = 0;
    expect(repeatPlacement(s)).toBe(true);
    s.level = -1;
    expect(repeatPlacement(s)).toBe(false);
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('labels repeat mode in %s', (locale) => {
    const copy = placementModeCopy(locale);
    expect(copy.lang).toBe(locale);
    expect(copy.repeat.length).toBeGreaterThan(0);
  });
});
