import { useEffect, useMemo, useRef, useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import type { ScopeView } from './color-correction-scope-job';
import { samePreviewView, type PreviewRequest } from './color-correction-preview-job';
import { createPreviewRunner } from './color-correction-preview-runner';
import {
  acceptPreviewFrames,
  planPreviewFrames,
  previewFrame,
  type FrameSlots,
} from './color-correction-preview-frames';

// live is the last rendered After frame. It stays on screen, marked busy, while a newer recipe renders.
type State = { source: ColorScopeInput; frames: FrameSlots; failed?: PreviewRequest; live?: Uint8ClampedArray };

export function useCorrectionPreview(source: ColorScopeInput, before: ScopeView, current: ScopeView) {
  const after = useMemo(
    () => ({ settings: current.settings, enabled: current.enabled }),
    [current.settings, current.enabled],
  );
  const [state, setState] = useState<State>({ source, frames: {} });
  const cache = useRef(state);
  const wanted = useRef({ before, after });
  // Requests made since the last jump to another comparison. Only their frames may become live.
  const moving = useRef(new WeakSet<PreviewRequest>());
  const runner = useRef<ReturnType<typeof createPreviewRunner> | null>(null);

  useEffect(() => {
    cache.current = { source, frames: {} };
    setState(cache.current);
    const next = createPreviewRunner(source, (request, result) => {
      const relevant = {
        before: samePreviewView(request.before, wanted.current.before) ? request.before : undefined,
        after: samePreviewView(request.after, wanted.current.after) ? request.after : undefined,
      };
      const live = result ? (moving.current.has(request) && result.after) || cache.current.live : undefined;
      if (!relevant.before && !relevant.after && (!result || live === cache.current.live)) return;
      cache.current = {
        source,
        frames: result ? acceptPreviewFrames(cache.current.frames, relevant, result) : cache.current.frames,
        failed: result ? undefined : relevant,
        live,
      };
      setState(cache.current);
    });
    runner.current = next;
    return () => {
      next.dispose();
      runner.current = null;
    };
  }, [source]);

  useEffect(() => {
    // Auto and Reset change the comparison. The old frame can't stand in for that jump.
    const jump = wanted.current.before !== before;
    if (jump) moving.current = new WeakSet();
    wanted.current = { before, after };
    const planned = planPreviewFrames(cache.current.frames, before, after);
    cache.current = { source, frames: planned.frames, live: jump ? undefined : cache.current.live };
    setState(cache.current);
    if (!planned.request.before && !planned.request.after) return;
    moving.current.add(planned.request);
    runner.current?.request(planned.request);
  }, [source, before, after]);

  const frames = state.source === source ? state.frames : {};
  const live = state.source === source && after.enabled ? state.live : undefined;
  return {
    before: previewFrame(frames, 'before', before, source.pixels),
    after: previewFrame(frames, 'after', after, live ?? source.pixels),
    beforeError: samePreviewView(state.failed?.before, before),
    afterError: samePreviewView(state.failed?.after, after),
  };
}
