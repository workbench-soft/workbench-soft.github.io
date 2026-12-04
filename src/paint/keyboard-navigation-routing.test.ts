import { describe, expect, it } from 'vitest';
import { routeKeyDown } from './engine/keyboard-routing';
import { keyboardFixture } from './keyboard-routing-fixture';

describe('Paint keyboard navigation routing', () => {
  it('blocks viewport shortcuts during gestures and touches but routes selection commands', () => {
    for (const busy of ['gesture', 'touches'] as const) {
      const f = keyboardFixture({ key: '=', ctrlKey: true });
      f.state[busy] = true;
      routeKeyDown(f.event, f.ports);
      expect(f.event.preventDefault).toHaveBeenCalled();
      expect(f.ports.commands.zoomIn).not.toHaveBeenCalled();
      f.event.key = 'a';
      routeKeyDown(f.event, f.ports);
      expect(f.ports.commands.selectAll).toHaveBeenCalledOnce();
      f.state[busy] = false;
      f.event.key = '=';
      routeKeyDown(f.event, f.ports);
      expect(f.ports.commands.zoomIn).toHaveBeenCalledOnce();
    }
  });

  it('pans only from the canvas or while Space is held, using the latest gesture state', () => {
    const f = keyboardFixture({ key: 'ArrowDown', shiftKey: true });
    f.target.canvas = false;
    routeKeyDown(f.event, f.ports);
    expect(f.ports.scroll).not.toHaveBeenCalled();
    f.state.space = true;
    routeKeyDown(f.event, f.ports);
    expect(f.ports.scroll).toHaveBeenCalledWith(0, -120);
    f.ports.scroll.mockClear();
    f.ports.transform.mockImplementationOnce(() => {
      f.state.gesture = true;
      return false;
    });
    routeKeyDown(f.event, f.ports);
    expect(f.ports.scroll).not.toHaveBeenCalled();
  });

  it('cancels a gesture before clearing a selection even when motion was also active', () => {
    const f = keyboardFixture({ key: 'Escape' });
    f.state.gesture = true;
    f.ports.stopMotion.mockImplementationOnce(() => {
      f.calls.push('stop');
      return true;
    });
    routeKeyDown(f.event, f.ports);
    expect(f.calls.slice(-2)).toEqual(['stop', 'cancelNavigation']);
    expect(f.ports.commands.clearMask).not.toHaveBeenCalled();
  });

  it('stops motion on the first Escape and clears floating inpaint and sampling once idle', () => {
    const f = keyboardFixture({ key: 'Escape' });
    f.state.floatingInpaint = true;
    f.ports.stopMotion.mockReturnValueOnce(true);
    routeKeyDown(f.event, f.ports);
    expect(f.ports.commands.cancelInpaint).not.toHaveBeenCalled();
    routeKeyDown(f.event, f.ports);
    expect(f.calls.slice(-4)).toEqual(['stop', 'cancelInpaint', 'clearMask', 'clearSampling']);
  });

  it('consumes deletion but leaves modified unknown shortcuts to the browser', () => {
    for (const key of ['Delete', 'Backspace']) {
      const f = keyboardFixture({ key, ctrlKey: true });
      routeKeyDown(f.event, f.ports);
      expect(f.ports.commands.deleteSelection).not.toHaveBeenCalled();
      expect(f.event.preventDefault).not.toHaveBeenCalled();
      f.event.ctrlKey = false;
      routeKeyDown(f.event, f.ports);
      expect(f.ports.commands.deleteSelection).toHaveBeenCalledOnce();
      expect(f.event.preventDefault).toHaveBeenCalledOnce();
    }
  });

  it('chooses tool shortcuts only from the canvas or palette without Alt', () => {
    const f = keyboardFixture({ key: 'b' });
    f.target.canvas = false;
    routeKeyDown(f.event, f.ports);
    expect(f.ports.choose).not.toHaveBeenCalled();
    f.target.palette = true;
    routeKeyDown(f.event, f.ports);
    expect(f.ports.choose).toHaveBeenCalledExactlyOnceWith('brush');
    f.event.altKey = true;
    routeKeyDown(f.event, f.ports);
    expect(f.ports.choose).toHaveBeenCalledOnce();
  });
});
