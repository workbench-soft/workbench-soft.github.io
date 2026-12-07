import { afterEach, describe, expect, it } from 'vitest';
import { placementState } from './placement-test-support.ts';
import { rememberBlankWorkshop, enableStarterBuild, starterBuildNext } from './starter-build.ts';
import { starterBuildCopy } from './starter-build-copy.ts';
import { setRepeatPlacement } from './placement-mode.ts';
import { armPlacement } from './placement-draft.ts';
import { tutorialLibrary } from './tutorial-library.ts';

afterEach(() => {
  tutorialLibrary.value = undefined;
});

function fixture() {
  const s = placementState();
  s.design = { parts: [], links: [] };
  armPlacement(s, null);
  setRepeatPlacement(s, false);
  return s;
}

describe('First-build shortcuts', () => {
  it('suggests only the next kind in the newly chosen blank workshop after the hint', () => {
    const s = fixture();
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    rememberBlankWorkshop(s);
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    enableStarterBuild(s);
    expect(starterBuildNext(s, 'saved')).toEqual({ kind: 'ball', reason: '' });
    s.design.parts.push({ id: 'ball', kind: 'ball', x: 100, y: 100, a: 0 });
    expect(starterBuildNext(s, 'saved')).toEqual({ kind: 'ramp', reason: '' });
    s.design.parts.push({ id: 'ramp', kind: 'ramp', x: 100, y: 200, a: 0.3 });
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    expect(s.send).not.toHaveBeenCalled();
  });

  it('respects the editing guard, tool, repeat mode and lesson scope', () => {
    const s = fixture();
    rememberBlankWorkshop(s);
    enableStarterBuild(s);
    expect(starterBuildNext(s, 'saving')?.reason).toContain('pending edit');
    s.tool = 'pan';
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    s.tool = 'select';
    armPlacement(s, 'ball');
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    armPlacement(s, null);
    setRepeatPlacement(s, true);
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    setRepeatPlacement(s, false);
    tutorialLibrary.value = { room: s.room, kinds: ['ball'] };
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
    tutorialLibrary.value = undefined;
    s.level = 0;
    expect(starterBuildNext(s, 'saved')).toBeUndefined();
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('provides distinct labels in %s', (locale) => {
    const copy = starterBuildCopy(locale);
    expect(copy.lang).toBe(locale);
    expect(copy.ball).not.toBe(copy.ramp);
    expect(copy.addBall).not.toBe(copy.addRamp);
  });
});
