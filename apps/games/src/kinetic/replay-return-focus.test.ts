import { afterEach, describe, expect, it, vi } from 'vitest';
import { restoreReplayFocus } from './replay-return-focus.ts';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const panel = {
    scrollTop: 0,
    scrollHeight: 1400,
    clientHeight: 400,
    getBoundingClientRect: () => ({ top: 100, bottom: 500 }),
  };
  const control = (top: number) => {
    const node = {
      isConnected: true,
      disabled: false,
      visible: true,
      inert: false,
      focus: vi.fn<(options?: FocusOptions) => void>(),
      matches: () => node.disabled,
      closest: (selector: string) => (selector === '.panel-body' ? panel : node.inert ? node : null),
      getClientRects: () => (node.visible ? [{}] : []),
      getBoundingClientRect: () => ({ top: top - panel.scrollTop, bottom: top + 44 - panel.scrollTop }),
    };
    return node;
  };
  const capture = control(1182),
    library = control(1230),
    fallback = vi.fn<() => void>();
  vi.stubGlobal('document', { getElementById: (id: string) => (id === 'replay-capture' ? capture : library) });
  vi.stubGlobal('getComputedStyle', () => ({ visibility: 'visible' }));
  const restore = () => restoreReplayFocus(capture as unknown as HTMLElement, fallback);
  return { panel, capture, library, fallback, restore };
}

describe('returning focus from the replay modal', () => {
  it('reveals the launcher within its panel even if native dialog restoration already focused it', () => {
    const f = fixture();
    f.restore();
    expect(f.capture.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(f.panel.scrollTop).toBe(734);
    expect(f.capture.getBoundingClientRect()).toEqual({ top: 448, bottom: 492 });
    expect(f.fallback).not.toHaveBeenCalled();
    f.restore();
    expect(f.panel.scrollTop).toBe(734);
  });

  it('returns to the activated capture launcher even when touch did not focus it', () => {
    const f = fixture();
    restoreReplayFocus(f.library as unknown as HTMLElement, f.fallback, 'replay-capture');
    expect(f.capture.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(f.library.focus).not.toHaveBeenCalled();
    expect(f.fallback).not.toHaveBeenCalled();
  });

  it('falls back when the activated capture launcher becomes disabled', () => {
    const f = fixture();
    f.capture.disabled = true;
    restoreReplayFocus(null, f.fallback, 'replay-capture');
    expect(f.capture.focus).not.toHaveBeenCalled();
    expect(f.library.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(f.fallback).not.toHaveBeenCalled();
  });

  it('uses the library launcher when capture becomes unavailable during the modal', () => {
    const f = fixture();
    f.capture.disabled = true;
    f.restore();
    expect(f.capture.focus).not.toHaveBeenCalled();
    expect(f.library.focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });
    expect(f.library.getBoundingClientRect()).toEqual({ top: 448, bottom: 492 });
  });

  it('returns to the canvas when both launchers are hidden, disconnected or inert', () => {
    const f = fixture();
    f.capture.visible = false;
    f.library.isConnected = false;
    f.restore();
    expect(f.fallback).toHaveBeenCalledOnce();
    expect(f.capture.focus).not.toHaveBeenCalled();
    expect(f.library.focus).not.toHaveBeenCalled();
    expect(f.panel.scrollTop).toBe(0);
  });
});
