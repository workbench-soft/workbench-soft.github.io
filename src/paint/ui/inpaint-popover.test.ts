import { afterEach, describe, expect, it, vi } from 'vitest';
import { attachInpaintDrag, showInpaintPopover } from '../engine/inpaint-popover.js';

function nativeNodes() {
  const style = {
    left: '',
    top: '',
    removeProperty(key: 'left' | 'top') {
      this[key] = '';
    },
  };
  const dialog = Object.assign(new EventTarget(), {
    style,
    getBoundingClientRect: () => ({
      width: 200,
      height: 100,
      left: Number.parseInt(style.left) || 0,
      top: Number.parseInt(style.top) || 0,
    }),
    classList: { add: vi.fn(), remove: vi.fn() },
    show: vi.fn(),
  });
  const handle = Object.assign(new EventTarget(), { setPointerCapture: vi.fn() });
  return { dialog, handle };
}

const pointer = (type: string, props: object) => Object.assign(new Event(type, { cancelable: true }), props);

afterEach(() => vi.unstubAllGlobals());

describe('Paint floating Inpaint dialog', () => {
  it('clamps placement and drag, ignores other pointers and releases all listeners', () => {
    const viewport = Object.assign(new EventTarget(), { innerWidth: 800, innerHeight: 600 });
    vi.stubGlobal('window', viewport);
    const { dialog, handle } = nativeNodes();
    const dispose = attachInpaintDrag(
      dialog as unknown as HTMLElement,
      handle as unknown as HTMLElement,
      { x: 900, y: -100 },
    );
    expect(dialog.style).toMatchObject({ left: '592px', top: '8px' });
    const down = pointer('pointerdown', { button: 0, pointerId: 7, clientX: 600, clientY: 20 });
    handle.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    expect(handle.setPointerCapture).toHaveBeenCalledExactlyOnceWith(7);
    handle.dispatchEvent(pointer('pointermove', { pointerId: 8, clientX: 30, clientY: 40 }));
    expect(dialog.style.left).toBe('592px');
    handle.dispatchEvent(pointer('pointermove', { pointerId: 7, clientX: 100, clientY: 100 }));
    expect(dialog.style).toMatchObject({ left: '92px', top: '88px' });
    viewport.innerWidth = 260;
    viewport.innerHeight = 150;
    viewport.dispatchEvent(new Event('resize'));
    expect(dialog.style).toMatchObject({ left: '52px', top: '42px' });
    handle.dispatchEvent(new Event('lostpointercapture'));
    handle.dispatchEvent(pointer('pointermove', { pointerId: 7, clientX: 200, clientY: 200 }));
    expect(dialog.style.left).toBe('52px');
    dispose();
    viewport.dispatchEvent(new Event('resize'));
    expect(dialog.style).toMatchObject({ left: '', top: '' });
  });

  it('removes the floating class and drag styles on close', () => {
    vi.stubGlobal('window', Object.assign(new EventTarget(), { innerWidth: 800, innerHeight: 600 }));
    const { dialog, handle } = nativeNodes();
    showInpaintPopover(dialog as unknown as HTMLDialogElement, handle as unknown as HTMLElement, { x: 12, y: 34 });
    expect(dialog.classList.add).toHaveBeenCalledExactlyOnceWith('inpaint-floating');
    expect(dialog.show).toHaveBeenCalledOnce();
    dialog.dispatchEvent(new Event('close'));
    expect(dialog.classList.remove).toHaveBeenCalledExactlyOnceWith('inpaint-floating');
    expect(dialog.style).toMatchObject({ left: '', top: '' });
  });
});
