import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindSoundLifecycle } from './sound-lifecycle.ts';
import type { SoundEffects } from './sound.ts';

afterEach(() => vi.unstubAllGlobals());
function setup() {
  const document = Object.assign(new EventTarget(), { hidden: false });
  const window = new EventTarget();
  vi.stubGlobal('document', document);
  vi.stubGlobal('window', window);
  const sound = {
    unlock: vi.fn<SoundEffects['unlock']>(),
    setForeground: vi.fn<SoundEffects['setForeground']>(),
    dispose: vi.fn<SoundEffects['dispose']>(),
  };
  const cleanup = vi.fn<() => void>();
  const dispose = bindSoundLifecycle(sound as unknown as SoundEffects, cleanup);
  return { document, window, sound, cleanup, dispose };
}

describe('Sound page lifecycle', () => {
  it('silences a hidden document and restores only foreground eligibility', () => {
    const { document, window, sound, dispose } = setup();
    document.hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(sound.setForeground).toHaveBeenLastCalledWith(false);
    document.hidden = false;
    window.dispatchEvent(new Event('pageshow'));
    expect(sound.setForeground).toHaveBeenLastCalledWith(true);
    document.dispatchEvent(new Event('pointerdown'));
    expect(sound.unlock).not.toHaveBeenCalled();
    dispose();
  });

  it('keeps the back-forward cache recoverable and tears down listeners on a full exit', () => {
    const { document, window, sound, cleanup } = setup();
    const cached = Object.assign(new Event('pagehide'), { persisted: true });
    window.dispatchEvent(cached);
    expect(sound.setForeground).toHaveBeenLastCalledWith(false);
    expect(sound.dispose).not.toHaveBeenCalled();
    window.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: false }));
    expect(sound.dispose).toHaveBeenCalledOnce();
    expect(cleanup).toHaveBeenCalledOnce();
    sound.setForeground.mockClear();
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
    expect(sound.setForeground).not.toHaveBeenCalled();
  });
});
