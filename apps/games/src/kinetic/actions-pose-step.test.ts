import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_PART_ANGLE, WORLD } from '../shared/machine.ts';
import { ROTATION_STEP } from '../shared/machine-mechanism-actions.ts';
import { nudge, rotate } from './actions.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';
import { updateFeedback } from './feedback-ui.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./group-actions.ts', () => ({ performGroupAction: vi.fn<() => void>() }));
vi.mock('./arrange-actions.ts', () => ({ performArrangement: vi.fn<() => void>() }));
vi.mock('./placement-action.ts', () => ({ place: vi.fn<() => void>() }));

afterEach(() => vi.clearAllMocks());

function fixture(x = 100, y = 100, a = 0.25) {
  const s = groupState();
  selectOnly(s, 'a');
  const part = { ...s.design.parts[0], x, y, a };
  s.design.parts[0] = part;
  return { s, part };
}

describe('Discrete single-part pose edits', () => {
  it('clamps a nudge at the coordinate boundary while preserving its authoritative base', () => {
    const { s, part } = fixture(WORLD - 3, -WORLD + 4);
    nudge(s, 10, -10);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base: part,
      part: { ...part, x: WORLD, y: -WORLD },
    });
  });

  it('does not send an unchanged boundary edit and allows moving back inside', () => {
    const { s, part } = fixture(WORLD, -WORLD);
    nudge(s, 10, -10);
    expect(s.send).not.toHaveBeenCalled();
    expect(updateFeedback).toHaveBeenCalledWith('notice', 'The part cannot move farther in that direction.');
    nudge(s, -1, 1);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base: part,
      part: { ...part, x: WORLD - 1, y: -WORLD + 1 },
    });
  });

  it.each([1, -1])('refuses a rotation beyond the signed angle limit (%s)', (sign) => {
    const { s, part } = fixture(100, 100, sign * MAX_PART_ANGLE);
    rotate(s, sign);
    expect(s.send).not.toHaveBeenCalled();
    expect(updateFeedback).toHaveBeenCalledWith('notice', 'Position or rotation is outside the supported range.');
    rotate(s, -sign);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({
      t: 'edit',
      base: part,
      part: { ...part, a: part.a - sign * ROTATION_STEP },
    });
  });

  it('never sends nonfinite or zero increments', () => {
    const { s } = fixture();
    nudge(s, NaN, 1);
    nudge(s, 1, Infinity);
    nudge(s, 0, 0);
    rotate(s, Infinity);
    rotate(s, NaN);
    rotate(s, 0);
    expect(s.send).not.toHaveBeenCalled();
  });

  it('retains edit phase, selection and connection guards', () => {
    const { s } = fixture();
    s.phase = 'paused';
    nudge(s, 10, 0);
    rotate(s, 1);
    s.phase = 'edit';
    s.connected = false;
    nudge(s, 10, 0);
    rotate(s, 1);
    s.connected = true;
    selectOnly(s, 'missing');
    nudge(s, 10, 0);
    rotate(s, 1);
    expect(s.send).not.toHaveBeenCalled();
  });
});
