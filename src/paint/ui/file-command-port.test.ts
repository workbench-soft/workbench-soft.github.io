import { describe, expect, it, vi } from 'vitest';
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
    const ready = vi.fn();
    target.addEventListener('paint:file-port-ready', ready);
    const published = publishFileCommandPort(target, commands, { canUndo: false, canRedo: false });
    const receive = vi.fn();
    target.dispatchEvent(new CustomEvent('paint:request-file-port', { detail: receive }));
    const port = receive.mock.calls[0][0];
    expect(ready).toHaveBeenCalledOnce();
    expect(port.getHistory()).toEqual({ canUndo: false, canRedo: false });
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
    target.dispatchEvent(new CustomEvent('paint:request-file-port', { detail: receive }));
    expect(receive).toHaveBeenCalledOnce();
  });
});
