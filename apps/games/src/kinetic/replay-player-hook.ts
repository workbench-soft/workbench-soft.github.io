import { replayViewCopy } from './replay-view-copy.ts';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ReplayDocument } from '../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';
import { ReplayRenderer } from './replay-renderer.ts';
import { ReplayPlayback } from './replay-playback.ts';
import { bindReplayPan } from './replay-canvas-input.ts';
import { observeReplayViewport } from './replay-viewport.ts';

export function useReplayPlayer(replay: ReplayDocument, index: ReplayIndex) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [player, setPlayer] = useState<ReplayPlayback>();
  const [view, setView] = useState({ tick: 0, playing: false }),
    [error, setError] = useState('');
  useLayoutEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    setError('');
    try {
      const renderer = new ReplayRenderer(surface, replay, index);
      const playback = new ReplayPlayback(renderer, (tick, playing) => setView({ tick, playing }));
      renderer.selected = replay.blueprint.design.parts[0]?.id ?? '';
      setPlayer(playback);
      const stopViewport = observeReplayViewport(surface, renderer),
        unbind = bindReplayPan(surface, renderer);
      const visibility = () => {
        if (document.visibilityState === 'hidden') playback.pause();
      };
      document.addEventListener('visibilitychange', visibility);
      return () => {
        stopViewport();
        playback.dispose();
        unbind();
        document.removeEventListener('visibilitychange', visibility);
      };
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : replayViewCopy().drawFailed);
    }
  }, [replay, index]);
  return { canvas, player, view, error };
}
