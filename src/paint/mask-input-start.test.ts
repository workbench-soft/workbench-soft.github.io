import { describe, expect, it } from 'vitest';
import { beginMaskInput } from './engine/mask-input-start';
import { maskStartFixture } from './mask-input-start-fixture';

describe('Paint mask input start', () => {
  it.each([
    [false, false, 'Select a visible, unlocked layer.'],
    [true, true, 'Cancel or finish generation before editing the mask.'],
    [false, true, 'Cancel or finish generation before editing the mask.'],
  ] as const)('gates editable=%s, generating=%s before reading mask state', (editable, generating, message) => {
    const f = maskStartFixture();
    f.ports.editable.mockReturnValue(editable);
    f.ports.generating.mockReturnValue(generating);
    beginMaskInput(f.event, f.point, undefined, f.ports);
    expect(f.ports.say).toHaveBeenCalledWith(message);
    expect(f.ports.mode).not.toHaveBeenCalled();
    expect(f.ports.create).not.toHaveBeenCalled();
    expect(f.ports.capture).not.toHaveBeenCalled();
  });

  it('captures the mask brush before selecting, drawing its first dab and previewing', () => {
    const f = maskStartFixture();
    f.ports.bounds.mockReturnValue(null);
    beginMaskInput(f.event, f.point, undefined, f.ports);
    expect(f.ports.create).toHaveBeenCalledWith(null, f.point, 'brush', undefined, 12);
    expect(f.calls).toEqual(['create', 'set:7', 'capture', 'selected', 'stroke', 'paint']);
    expect(f.ports.capture).toHaveBeenCalledWith(7);
    expect(f.ports.stroke).toHaveBeenCalledWith(f.gesture, f.point);
    expect(f.ports.paint).toHaveBeenCalledWith(f.gesture);
  });

  it.each(['missing-bounds', 'outside'])('rejects a mask move with %s before allocating or capturing', (reason) => {
    const f = maskStartFixture();
    f.ports.mode.mockReturnValue('move');
    if (reason === 'missing-bounds') f.ports.bounds.mockReturnValue(null);
    else f.point.x = 41;
    beginMaskInput(f.event, f.point, undefined, f.ports);
    expect(f.calls).toEqual([]);
    expect(f.ports.width).not.toHaveBeenCalled();
  });

  it.each([undefined, 'se'])('captures a valid mask transform with handle=%s without brushing', (corner) => {
    const f = maskStartFixture();
    f.ports.mode.mockReturnValue('move');
    f.gesture.kind = 'inpaintMove';
    if (corner) f.point.x = 90;
    beginMaskInput(f.event, f.point, corner, f.ports);
    expect(f.ports.create).toHaveBeenCalledWith(f.bounds, f.point, 'move', corner, 12);
    expect(f.calls).toEqual(['create', 'set:7', 'capture']);
    expect(f.ports.stroke).not.toHaveBeenCalled();
  });
});
