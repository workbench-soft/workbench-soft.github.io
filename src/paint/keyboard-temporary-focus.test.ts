import { describe, expect, it } from 'vitest';
import { routeKeyDown, routeKeyUp } from './engine/keyboard-routing';
import { keyboardFixture } from './keyboard-routing-fixture';

describe('temporary keyboard tools respect focused controls', () => {
  it.each(['button', 'input', 'body'] as const)('leaves Alt on a %s untouched without falling through', (kind) => {
    const f = keyboardFixture({ key: 'Alt', altKey: true });
    Object.assign(f.target, { canvas: false, spaceControl: kind === 'button', input: kind === 'input' });
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual([]);
    expect(f.event.preventDefault).not.toHaveBeenCalled();
  });

  it.each(['canvas', 'palette'] as const)('keeps Alt entry available from the %s', (target) => {
    const f = keyboardFixture({ key: 'Alt', altKey: true });
    Object.assign(f.target, { canvas: target === 'canvas', palette: target === 'palette' });
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['prevent', 'sync']);
  });

  it.each(['gesture', 'touches'] as const)('preserves modifier ownership during an active %s session', (busy) => {
    const f = keyboardFixture({ key: 'Alt', altKey: true });
    Object.assign(f.target, { canvas: false, input: true, control: true });
    f.state[busy] = true;
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['prevent', 'sync']);
  });

  it.each(['Shift', 'Control', 'Meta', 'x'])(
    'cannot turn ignored property Alt into a tool switch on subsequent %s down/up',
    (key) => {
      const f = keyboardFixture({ key, altKey: true });
      Object.assign(f.target, { canvas: false, spaceControl: true });
      f.state.modifiersHeld = true;
      routeKeyDown(f.event, f.ports);
      routeKeyUp(f.event, f.ports);
      expect(f.ports.syncModifiers).not.toHaveBeenCalled();
      expect(f.ports.choose).not.toHaveBeenCalled();
      expect(f.event.preventDefault).not.toHaveBeenCalled();
    },
  );

  it('releases accepted Alt after focus moves to an input or modal', () => {
    const f = keyboardFixture({ key: 'Alt', altKey: false });
    Object.assign(f.target, { canvas: false, input: true, control: true });
    f.state.modifiersHeld = true;
    f.ports.blocked.mockReturnValue(true);
    routeKeyUp(f.event, f.ports);
    expect(f.calls).toEqual(['sync', 'refresh']);
  });

  it('still synchronizes ordinary property modifiers when Alt is not held', () => {
    const f = keyboardFixture({ key: 'Shift', shiftKey: true });
    Object.assign(f.target, { canvas: false, spaceControl: true });
    routeKeyDown(f.event, f.ports);
    expect(f.ports.syncModifiers).toHaveBeenCalled();
    f.ports.syncModifiers.mockClear();
    routeKeyUp(f.event, f.ports);
    expect(f.ports.syncModifiers).toHaveBeenCalledOnce();
  });
});
