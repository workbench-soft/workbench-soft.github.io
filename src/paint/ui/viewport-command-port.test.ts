import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { publishViewportPort, viewportPresentation } from '../engine/viewport-command-port.js';

describe('Paint viewport UI boundary', () => {
  it('publishes only visible changes in zoom and wheel mode', () => {
    const target = new EventTarget();
    const commands = {
      zoomIn: vi.fn(),
      zoomOut: vi.fn(),
      actualSize: vi.fn(),
      fit: vi.fn(),
      toggleWheelMode: vi.fn(),
      pan: vi.fn(),
    };
    const releaseNative = vi.fn();
    const published = publishViewportPort(target, commands, 1, 'zoom', releaseNative);
    const receive = vi.fn();
    awaitPaintPort(target, 'viewport-port', receive);
    const port = receive.mock.calls[0][0];
    expect(published.isReactOwned()).toBe(false);
    port.claimReact();
    port.claimReact();
    expect(published.isReactOwned()).toBe(true);
    expect(releaseNative).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const unsubscribe = port.subscribe(listener);
    published.setView(1.001, 'zoom');
    expect(listener).not.toHaveBeenCalled();
    published.setView(1.25, 'zoom');
    expect(listener).toHaveBeenCalledExactlyOnceWith(viewportPresentation(1.25, 'zoom'));
    published.setView(1.25, 'pan');
    expect(port.getState().wheelMode).toBe('pan');
    port.commands.fit();
    expect(commands.fit).toHaveBeenCalledOnce();
    unsubscribe();
    published.setView(1, 'pan');
    expect(listener).toHaveBeenCalledTimes(2);
    published.destroy();
    awaitPaintPort(target, 'viewport-port', receive);
    expect(receive).toHaveBeenCalledOnce();
  });

  it('preserves zoom limits and fractional zoom presentation', () => {
    expect(viewportPresentation(0.01, 'zoom')).toMatchObject({ percent: 1, canZoomOut: false });
    expect(viewportPresentation(8, 'pan')).toMatchObject({ percent: 800, canZoomIn: false });
    expect(viewportPresentation(0.753, 'zoom').percent).toBe(75);
  });
});
