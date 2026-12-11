import { describe, expect, it } from 'vitest';
import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { editCapability } from '../edit-capability.ts';
import { groupState } from '../group-test-support.ts';
import { spatialKeyDown } from './keyboard.ts';
import { moveSpatialGroup } from './group-move.ts';

const key = (value: string) => ({ key: value }) as KeyboardEvent;
function spatialState() {
  const s = groupState();
  s.design.space = 'spatial';
  const editCapabilities = ['translate-parts', SPATIAL_TRANSLATE_CAPABILITY];
  s.revision = { rev: 5, editProtocol: 1, editCapabilities };
  return s;
}

describe('Spatial group keyboard movement', () => {
  it('sends one depth or height edit for the entire selection, not individual part edits', () => {
    const s = spatialState();
    s.gridStep = 12;
    expect(spatialKeyDown(s, key('ArrowUp'))).toBe(true);
    expect(s.send).toHaveBeenCalledWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 0,
      dy: 0,
      dz: -12,
    });
    expect(spatialKeyDown(s, key('PageUp'))).toBe(true);
    expect(s.send).toHaveBeenCalledTimes(2);
    expect(s.send).toHaveBeenLastCalledWith({
      t: 'translate-parts',
      bases: s.design.parts.slice(0, 2),
      dx: 0,
      dy: -12,
      dz: 0,
    });
  });

  it('refuses a server without the spatial capability rather than silently dropping depth', () => {
    const s = groupState();
    s.design.space = 'spatial';
    expect(moveSpatialGroup(s, [0, 0, 12])).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
    expect(editCapability({ t: 'translate-parts', dz: 12 })).toBe(SPATIAL_TRANSLATE_CAPABILITY);
    expect(editCapability({ t: 'translate-parts' })).toBe('translate-parts');
  });

  it('does not send a partial group when a member crosses a bound or overlaps another body', () => {
    const s = spatialState();
    expect(moveSpatialGroup(s, [0, 0, 3000])).toBe(false);
    s.design.parts[2] = { ...s.design.parts[2], x: 100, y: 100, z: 150 };
    expect(moveSpatialGroup(s, [0, 0, 150])).toBe(false);
    expect(s.send).not.toHaveBeenCalled();
  });
});
