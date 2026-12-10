import { isNative } from '../game/platform.ts';

type Listener = () => void;
type Phase = 'background' | 'foreground';
const listeners: Record<Phase, Set<Listener>> = { background: new Set(), foreground: new Set() };
let bound = false;

const background = () => emit('background');
const foreground = () => emit('foreground');

function emit(phase: Phase) {
  for (const listener of Array.from(listeners[phase])) {
    try {
      listener();
    } catch {
      // One failing subscriber must not stop the others from saving or resuming.
    }
  }
}

// Browser page lifecycle plus native pause/resume map to two idempotent signals.
// Subscribers must tolerate repeats: hidden, pagehide and freeze can all fire for one exit.
function bind() {
  if (bound || typeof document === 'undefined') return;
  bound = true;
  document.addEventListener('visibilitychange', () =>
    document.visibilityState === 'hidden' ? background() : foreground(),
  );
  window.addEventListener('pagehide', background);
  window.addEventListener('pageshow', foreground);
  document.addEventListener('freeze', background);
  document.addEventListener('resume', foreground);
  // Capacitor also raises document pause; the App plugin covers WebViews that keep visibility.
  document.addEventListener('pause', background);
  if (isNative())
    void import('@capacitor/app')
      .then(({ App }) => App.addListener('appStateChange', ({ isActive }) => (isActive ? foreground() : background())))
      .catch(() => undefined);
}

function subscribe(phase: Phase, listener: Listener) {
  bind();
  listeners[phase].add(listener);
  return () => void listeners[phase].delete(listener);
}

export const onAppBackground = (listener: Listener) => subscribe('background', listener);
export const onAppForeground = (listener: Listener) => subscribe('foreground', listener);
