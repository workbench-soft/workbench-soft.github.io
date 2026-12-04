import { useEffect, useRef, useState } from 'preact/hooks';
import type { ReplayDocument } from '../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';
import { ReplayRenderer } from './replay-renderer.ts';
import { ReplayPlayback } from './replay-playback.ts';
import { bindReplayPan } from './replay-canvas-input.ts';

export function useReplayPlayer(replay: ReplayDocument, index: ReplayIndex) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [player, setPlayer] = useState<ReplayPlayback>();
  const [view, setView] = useState({ tick: 0, playing: false }),
    [error, setError] = useState('');
  useEffect(() => {
    if (!canvas.current) return;
    setError('');
    try {
      const renderer = new ReplayRenderer(canvas.current, replay, index);
      const playback = new ReplayPlayback(renderer, (tick, playing) => setView({ tick, playing }));
      renderer.selected = replay.blueprint.design.parts[0]?.id ?? '';
      setPlayer(playback);
      const resize = () => {
        const rect = canvas.current!.getBoundingClientRect();
        renderer.resize(Math.max(1, rect.width), Math.max(1, rect.height));
      };
      const observer = new ResizeObserver(resize),
        unbind = bindReplayPan(canvas.current, renderer);
      observer.observe(canvas.current);
      resize();
      const visibility = () => {
        if (document.visibilityState === 'hidden') playback.pause();
      };
      document.addEventListener('visibilitychange', visibility);
      return () => {
        observer.disconnect();
        playback.dispose();
        unbind();
        document.removeEventListener('visibilitychange', visibility);
      };
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Preview could not be drawn.');
    }
  }, [replay, index]);
  return { canvas, player, view, error };
}
