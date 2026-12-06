import { describe, expect, it, vi } from 'vitest';
import { transformKeyboardCommand } from './engine/transform-keyboard-command';
import { centerTransformLayer } from './engine/transform-center-command';
import { transformCommandFixture } from './transform-command-fixture';

const key = { key: 'ArrowRight', shiftKey: false, ctrlKey: false, metaKey: false };

describe('Paint keyboard transform commands', () => {
  it.each([
    { tool: 'brush' },
    { canvasTarget: false },
    { gesture: true },
    { touching: true },
    { space: true },
    { recognizing: true },
  ])('leaves keys to the owning context: %j', (blocked) => {
    const f = transformCommandFixture();
    const ports = { consume: vi.fn(), run: vi.fn() };
    expect(transformKeyboardCommand(key, { ...f.state, ...blocked }, f.sources, ports)).toBe(false);
    expect(ports.consume).not.toHaveBeenCalled();
    expect(ports.run).not.toHaveBeenCalled();
  });

  it('does not consume unrelated keys', () => {
    const f = transformCommandFixture();
    const ports = { consume: vi.fn(), run: vi.fn() };
    expect(transformKeyboardCommand({ ...key, key: 'Enter' }, f.state, f.sources, ports)).toBe(false);
    expect(ports.consume).not.toHaveBeenCalled();
  });

  it.each(['locked', 'loading', 'empty'])('consumes transform keys without editing a %s target', (guard) => {
    const f = transformCommandFixture();
    const ports = { consume: vi.fn(), run: vi.fn() };
    if (guard === 'locked') f.sources.editable.mockReturnValue(false);
    if (guard === 'loading') f.state.loading = true;
    if (guard === 'empty') {
      f.sources.frame.mockReturnValue(null);
      f.sources.bounds.mockReturnValue(null);
    }
    expect(transformKeyboardCommand(key, f.state, f.sources, ports)).toBe(true);
    expect(ports.consume).toHaveBeenCalledTimes(1);
    expect(ports.run).not.toHaveBeenCalled();
  });

  it('shares geometry and source ownership for resized pending selections', () => {
    const f = transformCommandFixture();
    f.sources.selection.mockReturnValue({ selected: true, bounds: f.bounds });
    const ports = { consume: vi.fn(), run: vi.fn() };
    expect(transformKeyboardCommand({ ...key, shiftKey: true, metaKey: true }, f.state, f.sources, ports)).toBe(true);
    const [gesture, end] = ports.run.mock.calls[0];
    expect(gesture).toMatchObject({
      kind: 'transform',
      layerId: 2,
      keyboard: true,
      pendingSelection: true,
      returnSourceId: 7,
      handle: 3,
      rotate: false,
      changed: false,
    });
    expect(gesture.original).toBe(f.bounds);
    expect(gesture.sourceCanvas).toBe(f.sources.active().canvas);
    expect(end).toEqual({ x: f.bounds.x + 10, y: f.bounds.y });
    expect(gesture.documentBefore).toBeUndefined();
  });

  it('keeps rotation independent of the resize modifier', () => {
    const f = transformCommandFixture();
    const ports = { consume: vi.fn(), run: vi.fn() };
    transformKeyboardCommand({ ...key, key: ']', ctrlKey: true }, f.state, f.sources, ports);
    expect(ports.run.mock.calls[0][0]).toMatchObject({ rotate: true, handle: -1 });
  });
});

describe('Paint center layer command', () => {
  it('centers actual layer bounds through the same lazy keyboard gesture and then focuses the canvas', () => {
    const f = transformCommandFixture();
    f.sources.frame.mockReturnValue({ x: 0, y: 0, w: 100, h: 80 });
    const calls: string[] = [];
    const ports = {
      run: vi.fn(() => {
        calls.push('run');
      }),
      focus: vi.fn(() => {
        calls.push('focus');
      }),
    };
    expect(centerTransformLayer(f.state, f.sources, ports)).toBe(true);
    expect(ports.run).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'transform',
        keyboard: true,
        original: f.bounds,
        bounds: f.bounds,
        start: { x: f.bounds.x, y: f.bounds.y },
        handle: -1,
        rotate: false,
      }),
      { x: 30, y: 25 },
    );
    expect(f.sources.returnSource).not.toHaveBeenCalled();
    expect(calls).toEqual(['run', 'focus']);
  });

  it.each(['tool', 'gesture', 'loading', 'selection', 'locked', 'empty'])('leaves %s unchanged', (guard) => {
    const f = transformCommandFixture();
    if (guard === 'tool') f.state.tool = 'brush';
    if (guard === 'gesture') f.state.gesture = true;
    if (guard === 'loading') f.state.loading = true;
    if (guard === 'selection') f.sources.selection.mockReturnValue({ selected: true, bounds: f.bounds });
    if (guard === 'locked') f.sources.editable.mockReturnValue(false);
    if (guard === 'empty') f.sources.bounds.mockReturnValue(null);
    const ports = { run: vi.fn(), focus: vi.fn() };
    expect(centerTransformLayer(f.state, f.sources, ports)).toBe(false);
    expect(ports.run).not.toHaveBeenCalled();
    expect(ports.focus).not.toHaveBeenCalled();
  });
});
