import { afterEach, describe, expect, it, vi } from 'vitest';
import { replayDialogKey } from './replay-dialog-focus.ts';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const ownerDocument = { activeElement: null as unknown },
    nodes = ['close', 'file', 'timeline', 'name', 'save'].map((id) => ({
      id,
      tabIndex: 0,
      disabled: false,
      visible: true,
      inert: false,
      focus() {
        ownerDocument.activeElement = this;
      },
      matches() {
        return this.disabled;
      },
      closest() {
        return this.inert;
      },
      getClientRects() {
        return this.visible ? [{}] : [];
      },
    }));
  const dialog = { ownerDocument, querySelectorAll: () => nodes, focus: vi.fn<() => void>() };
  vi.stubGlobal('getComputedStyle', () => ({ visibility: 'visible' }));
  const key = (shiftKey = false, name = 'Tab') => {
    const event = { key: name, shiftKey, preventDefault: vi.fn<() => void>() };
    replayDialogKey(event as unknown as KeyboardEvent, dialog as unknown as HTMLDialogElement);
    return event;
  };
  return { nodes, dialog, key, ownerDocument };
}

describe('replay dialog keyboard boundary', () => {
  it('cycles both boundaries while leaving interior Tab and Escape native', () => {
    const f = fixture();
    f.nodes[4].focus();
    expect(f.key().preventDefault).toHaveBeenCalledOnce();
    expect(f.ownerDocument.activeElement).toBe(f.nodes[0]);
    expect(f.key(true).preventDefault).toHaveBeenCalledOnce();
    expect(f.ownerDocument.activeElement).toBe(f.nodes[4]);
    f.nodes[2].focus();
    expect(f.key().preventDefault).not.toHaveBeenCalled();
    expect(f.key(false, 'Escape').preventDefault).not.toHaveBeenCalled();
  });
  it('uses current enabled, rendered controls and includes pending aria-disabled targets', () => {
    const f = fixture();
    f.nodes[4].disabled = true;
    f.nodes[3].visible = false;
    f.nodes[1].inert = true;
    Object.assign(f.nodes[2], { ariaDisabled: 'true' });
    f.nodes[0].focus();
    f.key(true);
    expect(f.ownerDocument.activeElement).toBe(f.nodes[2]);
    f.ownerDocument.activeElement = { id: 'replay-title' };
    f.key(true);
    expect(f.ownerDocument.activeElement).toBe(f.nodes[2]);
  });
});
