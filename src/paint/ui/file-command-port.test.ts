import { describe, expect, it, vi } from 'vitest';
import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { publishFileCommandPort } from '../../../public/paint/modules/file-command-port.js';

describe('Paint UI command port', () => {
  it('supports late attachment and publishes only changes in history availability', () => {
    const target = new EventTarget();
    const commands = {
      newImage: vi.fn(),
      openPicker: vi.fn(),
      openFile: vi.fn(),
      toggleRecent: vi.fn(),
      isRecentOpen: () => false,
      subscribeRecentOpen: () => () => {},
      download: vi.fn(),
      undo: vi.fn(),
      redo: vi.fn(),
    };
    const releaseNative = vi.fn();
    const published = publishFileCommandPort(target, commands, { canUndo: false, canRedo: false }, releaseNative);
    const receive = vi.fn();
    awaitPaintPort(target, 'file-port', receive);
    const port = receive.mock.calls[0][0];
    expect(port.getHistory()).toEqual({ canUndo: false, canRedo: false });
    expect(published.isReactOwned()).toBe(false);
    port.claimReact();
    port.claimReact();
    expect(published.isReactOwned()).toBe(true);
    expect(releaseNative).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const unsubscribe = port.subscribe(listener);
    published.setHistory(false, false);
    expect(listener).not.toHaveBeenCalled();
    published.setHistory(true, false);
    expect(listener).toHaveBeenCalledExactlyOnceWith({ canUndo: true, canRedo: false });
    port.commands.undo();
    expect(commands.undo).toHaveBeenCalledOnce();
    unsubscribe();
    published.setHistory(false, true);
    expect(listener).toHaveBeenCalledOnce();
    published.destroy();
    awaitPaintPort(target, 'file-port', receive);
    expect(receive).toHaveBeenCalledOnce();
  });
});
