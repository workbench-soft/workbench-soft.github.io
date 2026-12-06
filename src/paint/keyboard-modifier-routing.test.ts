import { describe, expect, it } from 'vitest';
import { routeKeyDown, routeKeyUp } from './engine/keyboard-routing';
import { keyboardFixture } from './keyboard-routing-fixture';

describe('Paint keyboard modifier routing', () => {
  it('handles temporary Alt tools without sending the same key to gesture commands', () => {
    const f = keyboardFixture({ key: 'Alt', altKey: true });
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['prevent', 'sync']);
  });

  it('flushes pending samples before changing modifiers during a gesture', () => {
    for (const key of ['Shift', 'Control', 'Meta']) {
      const f = keyboardFixture({ key });
      f.state.gesture = true;
      routeKeyDown(f.event, f.ports);
      expect(f.calls.slice(0, 3)).toEqual(['flush', 'sync', 'refresh']);
    }
    const idle = keyboardFixture({ key: 'Shift' });
    routeKeyDown(idle.event, idle.ports);
    expect(idle.calls.slice(0, 4)).toEqual(['sync', 'flush', 'sync', 'refresh']);
  });

  it('releases held modifiers even when focus has moved into an input or modal', () => {
    for (const held of ['gesture', 'modifiersHeld'] as const) {
      const f = keyboardFixture({ key: 'Shift' });
      f.target.input = true;
      f.state[held] = true;
      f.ports.blocked.mockReturnValue(true);
      routeKeyUp(f.event, f.ports);
      expect(f.calls).toEqual(['flush', 'sync', 'refresh']);
    }
    const idle = keyboardFixture({ key: 'Shift' });
    idle.target.input = true;
    routeKeyUp(idle.event, idle.ports);
    expect(idle.calls).toEqual(['flush', 'refresh']);
  });

  it('preserves native button Space activation but always releases temporary pan on keyup', () => {
    const f = keyboardFixture({ key: ' ', code: 'Space' });
    f.target.spaceControl = true;
    routeKeyDown(f.event, f.ports);
    expect(f.calls).toEqual(['sync', 'refresh']);
    f.target.spaceControl = false;
    routeKeyDown(f.event, f.ports);
    expect(f.state.space).toBe(true);
    f.target.input = true;
    routeKeyUp(f.event, f.ports);
    expect(f.state.space).toBe(false);
    expect(f.ports.setSpace.mock.calls).toEqual([[true], [false]]);
  });
});
