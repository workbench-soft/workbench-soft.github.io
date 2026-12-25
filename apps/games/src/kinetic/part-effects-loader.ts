import type { EditorState } from './state.ts';

type Paint = (s: EditorState) => void;
const load = () => import('./part-effects.ts').then(({ paintPartEffects }) => paintPartEffects);

/** Loads the effects on the first frame and paints them from the next one on. A failed load leaves the parts bare. */
export function lazyEffects(fetch: () => Promise<Paint> = load): Paint {
  let paint: Paint | undefined;
  let loading: Promise<void> | undefined;
  return (s) => {
    if (paint) return paint(s);
    loading ??= fetch().then(
      (loaded) => {
        paint = loaded;
        s.invalidate();
      },
      () => {},
    );
  };
}
