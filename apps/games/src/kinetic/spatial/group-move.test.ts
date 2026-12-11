import { describe, expect, it } from 'vitest';
import { groupState } from '../group-test-support.ts';
import { spatialKeyDown } from './keyboard.ts';
import { moveSpatialGroup } from './group-move.ts';

const key = (value: string) => ({ key: value } as KeyboardEvent);

describe('Spatial group keyboard movement', () => {
  it('sends one depth or height edit for the entire selection, not individual part edits', () => {
    const s = groupState();
    s.design.space = 'spatial';
    s.gridStep = 10;
    expect(spatialKeyDown(s, key('ArrowUp'))).toBe(true);
    expect(s.send).toHaveBeenCalledWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 0,
      dy: 0,
      dz: -10,
    });
    expect(spatialKeyDown(s, key('PageUp'))).toBe(true);
    expect(s.send).toHaveBeenCalledTimes(2);
    expect(s.send).toHaveBeenLastCalledWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 0,
      dy: -10,
      dz: 0,
    });
  });

  it('does not send a partial group when a member crosses a bound or overlaps another body', () => {
    const s = groupState();
    s.design.space = 'spatial';
    expect(moveSpatialGroup(s, [0, 0, 3000])).toBe(false);
    s.design.parts[2] = { ...s.design.parts[2], x: 100, y: 100, z: 150 };
    expect(moveSpatialGroup(s, [0, 0, 150])).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
  });
});
