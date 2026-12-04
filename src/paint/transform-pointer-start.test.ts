import { describe, expect, it } from 'vitest';
import { beginPointerTransform } from './engine/transform-pointer-start';
import { transformCommandFixture, transformLayer } from './transform-command-fixture';

const pointer = { point: { x: 20, y: 30 }, pointerId: 4, rotate: false };

describe('Paint pointer transform start', () => {
  it('retains transparent active frames and starts a lazy gesture without a COW snapshot', () => {
    const { sources, state, bounds } = transformCommandFixture();
    const gesture = beginPointerTransform(pointer, state, sources)!;
    expect(sources.select).toHaveBeenCalledWith(2);
    expect(gesture).toMatchObject({
      kind: 'transform',
      pointerId: 4,
      layerId: 2,
      start: pointer.point,
      handle: -1,
      rotate: false,
      changed: false,
      angle: 0,
      returnSourceId: 7,
    });
    expect(gesture.original).toBe(bounds);
    expect(gesture.bounds).toBe(bounds);
    expect(gesture.sourceCanvas).toBe(sources.active().canvas);
    expect(gesture.documentBefore).toBeUndefined();
    expect(gesture.rasterSource).toBeUndefined();
  });

  it('autoselects the hit layer outside the frame, but retains the active layer when disabled', () => {
    const f = transformCommandFixture();
    const outside = { ...pointer, point: { x: 70, y: 70 } };
    expect(beginPointerTransform(outside, f.state, f.sources)?.layerId).toBe(1);
    f.sources.select(2);
    expect(beginPointerTransform(outside, { ...f.state, autoSelect: false }, f.sources)?.layerId).toBe(2);
  });

  it.each([
    { x: 9, y: 20 },
    { x: 10, y: 19 },
    { x: 50, y: 20 },
    { x: 10, y: 50 },
  ])('does not pick another layer outside a pending selection: %j', (point) => {
    const { sources, state, bounds } = transformCommandFixture();
    sources.selection.mockReturnValue({ selected: true, bounds });
    expect(beginPointerTransform({ ...pointer, point }, state, sources)).toBeNull();
    expect(sources.select).not.toHaveBeenCalled();
    expect(sources.say).toHaveBeenCalledWith('Drag inside the selected object or deselect it first.');
  });

  it.each([{ corner: 0, rotate: false }, { rotate: true }])(
    'allows explicit handles outside a pending selection: %j',
    (handle) => {
      const { sources, state, bounds } = transformCommandFixture();
      sources.selection.mockReturnValue({ selected: true, bounds });
      const gesture = beginPointerTransform({ ...pointer, ...handle, point: { x: -20, y: -20 } }, state, sources)!;
      expect(gesture.pendingSelection).toBe(true);
      expect(gesture.original).toBe(bounds);
      expect(sources.select).not.toHaveBeenCalled();
    },
  );

  it('selects locked hits without allowing them to transform', () => {
    const { sources, state, layers } = transformCommandFixture();
    layers.push({ ...transformLayer(3, 255), locked: true });
    expect(beginPointerTransform(pointer, state, sources)).toBeNull();
    expect(sources.select).toHaveBeenCalledWith(3);
    expect(sources.say).toHaveBeenCalledWith('Layer selected. Unlock it to transform.');
  });

  it('waits for recognition and ignores loading or empty layers', () => {
    const { sources, state } = transformCommandFixture();
    expect(beginPointerTransform(pointer, { ...state, recognizing: true }, sources)).toBeNull();
    expect(sources.say).toHaveBeenCalledWith('Wait for object recognition to finish, then drag.');
    expect(beginPointerTransform(pointer, { ...state, loading: true }, sources)).toBeNull();
    expect(sources.select).not.toHaveBeenCalled();
    sources.frame.mockReturnValue(null);
    sources.bounds.mockReturnValue(null);
    expect(beginPointerTransform({ ...pointer, corner: 3 }, state, sources)).toBeNull();
  });
});
