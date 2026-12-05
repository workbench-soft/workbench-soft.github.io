import { describe, expect, it } from 'vitest';
import { beginEditorGesture } from './engine/gesture-input-start';
import { gestureStartFixture } from './gesture-input-start-fixture';

describe('Paint gesture input ownership and targeting', () => {
  it.each(['busy', 'loading', 'secondary'] as const)('rejects %s input before effects', (gate) => {
    const f = gestureStartFixture();
    if (gate === 'secondary') f.event.button = 2;
    else f.state[gate] = true;
    beginEditorGesture(f.event, f.ports);
    expect(f.calls).toEqual([]);
    expect(f.ports.hover).not.toHaveBeenCalled();
    expect(f.ports.canEdit).not.toHaveBeenCalled();
  });

  it('settles opacity and the viewport before tracking, focus, coordinates and drawing', () => {
    const f = gestureStartFixture();
    beginEditorGesture(f.event, f.ports);
    expect(f.calls).toEqual(['settle', 'flush', 'track', 'focus', 'point', 'drawing']);
    expect(f.ports.drawing).toHaveBeenCalledWith(f.raw, f.event, null, 'subtract');
    expect(f.ports.hitTarget).not.toHaveBeenCalled();
    expect(f.ports.maskMode).toHaveBeenCalledWith(f.event);
  });

  it.each(['hand', 'space', 'middle', 'outside'])('prioritizes %s panning over mask/hover dispatch', (reason) => {
    const f = gestureStartFixture();
    f.state.tool = reason === 'hand' ? 'hand' : 'inpaint';
    f.state.space = reason === 'space';
    f.event.button = reason === 'middle' ? 1 : 0;
    f.target.inside = reason !== 'outside';
    beginEditorGesture(f.event, f.ports);
    expect(f.calls).toEqual([
      'settle',
      'flush',
      'track',
      'focus',
      'point',
      'prevent',
      'beginPan',
      'setPan',
      'refreshPointer',
      'captureViewport',
    ]);
    expect(f.ports.setPan).toHaveBeenCalledWith({ kind: 'pan', x: 200, y: 250, pointerId: 8 });
    expect(f.ports.captureViewport).toHaveBeenCalledWith(8);
    expect(f.ports.hover).not.toHaveBeenCalled();
    expect(f.ports.mask).not.toHaveBeenCalled();
  });

  it('uses modifier/tool state refreshed by pointer tracking', () => {
    const f = gestureStartFixture();
    f.ports.track.mockImplementation(() => {
      f.state.space = true;
    });
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.setPan).toHaveBeenCalledOnce();
    expect(f.ports.drawing).not.toHaveBeenCalled();
    f.state.space = false;
    f.ports.track.mockImplementation(() => {
      f.state.tool = 'text';
    });
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.text).toHaveBeenCalledWith(f.raw);
  });

  it('uses the projected hover hit with a stage fallback and preserves its drawing axis', () => {
    const f = gestureStartFixture();
    const projected = { x: 15, y: 35 };
    f.ports.hover.mockReturnValue(projected);
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.hitTarget).toHaveBeenCalledWith(f.event, projected, f.raw);
    expect(f.ports.corner).toHaveBeenCalledWith(f.stage);
    expect(f.ports.drawing).toHaveBeenCalledWith(projected, f.event, f.axis, 'subtract');
  });

  it('rejects a projected hit outside the stage without starting a new pan or edit', () => {
    const f = gestureStartFixture();
    f.ports.hover.mockReturnValue({ x: 25, y: 20 });
    f.ports.hitTarget.mockReturnValue({ ...f.target, inside: false });
    beginEditorGesture(f.event, f.ports);
    expect(f.calls).toEqual(['settle', 'flush', 'track', 'focus', 'point']);
    expect(f.ports.corner).not.toHaveBeenCalled();
    expect(f.ports.canEdit).not.toHaveBeenCalled();
  });
});
