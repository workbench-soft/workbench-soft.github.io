import { describe, expect, it } from 'vitest';
import { beginEditorGesture } from './engine/gesture-input-start';
import { gestureStartFixture } from './gesture-input-start-fixture';

describe('Paint projected transform starts', () => {
  it('uses the projected target and assigns the hover axis to the resulting drag', () => {
    const f = gestureStartFixture();
    f.state.tool = 'transform';
    const projected = { x: 10, y: 20 };
    const target = { ...f.target };
    const gesture = { handle: -1, axis: null as typeof f.axis | null };
    f.ports.hover.mockReturnValue(projected);
    f.ports.hitTarget.mockReturnValue(target);
    f.ports.transform.mockImplementation(() => {
      f.ports.currentTransform.mockReturnValue(gesture);
    });
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.transform).toHaveBeenCalledWith(f.event, projected, target);
    expect(gesture.axis).toBe(f.axis);
    expect(f.ports.drawing).not.toHaveBeenCalled();
  });

  it.each(['resize', 'missing-handle', 'no-gesture', 'no-hover'])('keeps the transform axis for %s', (scenario) => {
    const f = gestureStartFixture();
    f.state.tool = 'transform';
    const prior = { origin: { x: 2, y: 3 }, angle: 1 };
    const gesture = { handle: scenario === 'missing-handle' ? undefined : scenario === 'resize' ? 0 : -1, axis: prior };
    if (scenario !== 'no-hover') f.ports.hover.mockReturnValue({ x: 10, y: 20 });
    f.ports.currentTransform.mockReturnValue(scenario === 'no-gesture' ? null : gesture);
    beginEditorGesture(f.event, f.ports);
    expect(f.ports.transform).toHaveBeenCalledOnce();
    expect(f.ports.axis).not.toHaveBeenCalled();
    expect(gesture.axis).toBe(prior);
  });
});
