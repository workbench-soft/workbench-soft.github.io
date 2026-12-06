import { describe, expect, it } from 'vitest';
import { routeKeyDown } from './engine/keyboard-routing';
import { keyboardFixture } from './keyboard-routing-fixture';

describe('Paint keyboard context routing', () => {
  it('leaves modal, composed and already-consumed events untouched', () => {
    for (const condition of ['modal', 'isComposing', 'defaultPrevented'] as const) {
      const f = keyboardFixture({ key: 'z', code: 'KeyZ', ctrlKey: true });
      if (condition === 'modal') f.ports.blocked.mockReturnValue(true);
      else f.event[condition] = true;
      routeKeyDown(f.event, f.ports);
      expect(f.calls).toEqual([]);
    }
  });

  it('routes history before native nontext controls without taking text undo', () => {
    for (const editingText of [false, true]) {
      const f = keyboardFixture({ key: 'я', code: 'KeyZ', ctrlKey: true });
      Object.assign(f.target, { input: true, control: true, editingText });
      routeKeyDown(f.event, f.ports);
      expect(f.calls).toEqual(editingText ? [] : ['prevent', 'undo']);
    }
    const redo = keyboardFixture({ key: 'z', code: 'KeyZ', metaKey: true, shiftKey: true });
    routeKeyDown(redo.event, redo.ports);
    expect(redo.calls).toEqual(['prevent', 'redo']);
  });

  it('keeps native controls out of export and tool commands', () => {
    const f = keyboardFixture({ key: 's', ctrlKey: true });
    f.target.control = true;
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual([]);
  });

  it('consumes save while export is open without reopening it or running history', () => {
    const f = keyboardFixture({ key: 's', ctrlKey: true });
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['prevent', 'export']);
    f.calls.length = 0;
    f.state.exporting = true;
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['prevent']);
    f.calls.length = 0;
    Object.assign(f.event, { key: 'z', code: 'KeyZ' });
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual([]);
  });

  it('cancels pending smart selection before tool handlers and viewport motion', () => {
    const f = keyboardFixture({ key: 'Escape' });
    f.state.smartPending = true;
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['sync', 'refresh', 'prevent', 'cancelSmart']);
  });

  it('gives smart selection precedence over transforms and both precedence over viewport pan', () => {
    const f = keyboardFixture({ key: 'ArrowLeft' });
    f.ports.smart.mockReturnValueOnce(true);
    routeKeyDown(f.event, f.ports);
    expect(f.ports.transform).not.toHaveBeenCalled();
    expect(f.ports.scroll).not.toHaveBeenCalled();
    f.ports.transform.mockReturnValueOnce(true);
    routeKeyDown(f.event, f.ports);
    expect(f.ports.scroll).not.toHaveBeenCalled();
    routeKeyDown(f.event, f.ports);
    expect(f.ports.scroll).toHaveBeenCalledWith(40, 0);
  });

  it('rechecks focus ownership after modifier effects', () => {
    const f = keyboardFixture({ key: 'Delete' });
    f.ports.syncModifiers.mockImplementationOnce(() => {
      f.target.control = true;
    });
    routeKeyDown(f.event, f.ports);
    expect(f.ports.smart).not.toHaveBeenCalled();
    expect(f.ports.commands.deleteSelection).not.toHaveBeenCalled();
  });
});
