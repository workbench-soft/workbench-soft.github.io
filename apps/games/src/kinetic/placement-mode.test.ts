import { afterEach, describe, expect, it } from 'vitest';
import { repeatPlacement, setRepeatPlacement } from './placement-mode.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { placementModeCopy } from './placement-mode-copy.ts';

afterEach(() => {
  tutorialLibrary.value = undefined;
});

describe('Local placement preference', () => {
  it('places one at a time by default and keeps repeat choices local to each workshop editor', () => {
    const a = { room: 'same-room', level: -1 };
    const b = { ...a };
    expect(repeatPlacement(a)).toBe(false);
    setRepeatPlacement(a, true);
    expect(repeatPlacement(a)).toBe(true);
    expect(repeatPlacement(b)).toBe(false);
    setRepeatPlacement(a, false);
    expect(repeatPlacement(a)).toBe(false);
  });

  it('uses single placement in guided practice and suspends repeat mode in missions', () => {
    const s = { room: 'practice', level: -1 };
    tutorialLibrary.value = { room: s.room, kinds: ['beam'] };
    expect(repeatPlacement(s)).toBe(false);
    tutorialLibrary.value = undefined;
    expect(repeatPlacement(s)).toBe(false);
    setRepeatPlacement(s, true);
    s.level = 0;
    expect(repeatPlacement(s)).toBe(false);
    s.level = -1;
    expect(repeatPlacement(s)).toBe(true);
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('labels repeat mode in %s', (locale) => {
    const copy = placementModeCopy(locale);
    expect(copy.lang).toBe(locale);
    expect(copy.repeat.length).toBeGreaterThan(0);
  });
});
