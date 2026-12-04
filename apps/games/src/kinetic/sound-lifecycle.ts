import type { SoundEffects } from './sound.ts';

export function bindSoundLifecycle(sound: SoundEffects, cleanup: () => void) {
  let disposed = false;
  const unlock = (event: Event) => {
    if (!event.isTrusted) return;
    if (event.target instanceof Element && event.target.closest('#sound, #sound-retry, #sound-preview')) return;
    sound.unlock();
  };
  const visibility = () => sound.setForeground(!document.hidden);
  const hide = (event: PageTransitionEvent) => {
    if (event.persisted) sound.setForeground(false);
    else dispose();
  };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
    document.removeEventListener('visibilitychange', visibility);
    document.removeEventListener('astro:before-swap', dispose);
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('pageshow', visibility);
    sound.dispose();
    cleanup();
  };
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', visibility);
  document.addEventListener('astro:before-swap', dispose);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', visibility);
  visibility();
  return dispose;
}
