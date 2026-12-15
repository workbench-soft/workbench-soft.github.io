import { describe, expect, it, vi } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { nudge, rotate } from './actions.ts';
import { applyPrecisePose } from './precise-submit.ts';
import { poseSnapshot } from './precise-model.ts';
import { groupState } from './group-test-support.ts';
import { replaceSelection, selectOnly } from './selection-state.ts';
import { translateSelection } from './group-translation.ts';
import { applyPartSetting } from './part-setting-submit.ts';
import { partSettingParameters } from './part-setting-parameters.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

const ball = (id: string, x: number, y = 0): Part => ({ id, kind: 'ball', x, y, a: 0 });
function fixture(parts: Part[]) {
  const s = groupState();
  s.design = { parts, links: [] };
  selectOnly(s, parts[0].id);
  return s;
}

describe('Collision checks on discrete editor controls', () => {
  it('blocks both nudge and precise position while allowing movement away', () => {
    const base = ball('a', 0);
    const s = fixture([base, ball('b', 50)]);
    nudge(s, 10, 0);
    const snapshot = poseSnapshot(base);
    expect(applyPrecisePose(s, snapshot.key, ['10', '0', '0'], [true, false, false], 'en', 'saved')).toContain(
      'Overlaps',
    );
    expect(s.send).not.toHaveBeenCalled();
    nudge(s, -10, 0);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base, part: { ...base, x: -10 } });
  });

  it('rejects a rotated beam and numeric growth into another body', () => {
    const beam: Part = { id: 'a', kind: 'beam', x: 0, y: 0, a: 0 };
    const s = fixture([beam, ball('b', 0, 45)]);
    rotate(s, 6);
    expect(s.send).not.toHaveBeenCalled();
    s.design.parts[1] = ball('b', 125);
    const size = partSettingParameters('beam', -1).find((parameter) => parameter.key === 'size')!;
    expect(applyPartSetting(s, beam.id, beam.kind, size, 150, 250)).toContain('Overlaps');
    expect(s.send).not.toHaveBeenCalled();
  });

  it('refuses a group step if any member collides', () => {
    const s = fixture([ball('a', 0), ball('b', 50), ball('c', 100)]);
    replaceSelection(s, ['a', 'b']);
    expect(translateSelection(s, 10, 0)).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(translateSelection(s, -10, 0)).toBe(true);
    expect(s.send).toHaveBeenCalledOnce();
  });

  it('uses depth when checking the same coordinates in a spatial scene', () => {
    const s = fixture([ball('a', 0), { ...ball('b', 10), z: 100 }]);
    s.design.space = 'spatial';
    nudge(s, 10, 0);
    expect(s.send).toHaveBeenCalledOnce();
    vi.mocked(s.send).mockClear();
    s.design.parts[1].z = 0;
    nudge(s, 10, 0);
    expect(s.send).not.toHaveBeenCalled();
  });
});
