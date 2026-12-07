import { useState } from 'preact/hooks';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../../shared/machine-replay-index.ts';
import { useReplayPlayer } from '../../kinetic/replay-player-hook.ts';
import { replayCanvasKey } from '../../kinetic/replay-canvas-input.ts';
import { ReplayControls } from './ReplayControls.tsx';
import { ReplayPartReadout } from './ReplayPartReadout.tsx';

export function ReplayPlayer({ document: replay, index }: { document: ReplayDocument; index: ReplayIndex }) {
  const { canvas, player, view, error } = useReplayPlayer(replay, index);
  const [selected, setSelected] = useState(0);
  return (
    <section lang="en" class="replay-player" aria-label="Read-only replay preview">
      {error && <p role="alert">{error}</p>}
      <canvas
        id="replay-canvas"
        ref={canvas}
        tabIndex={0}
        aria-label="Replay machine preview"
        aria-describedby="replay-canvas-help"
        onKeyDown={(e) => replayCanvasKey(e, player?.renderer)}
      />
      <div class="replay-buttons">
        <button type="button" onClick={() => player?.renderer.fit()}>
          Fit current frame
        </button>
        <button type="button" aria-label="Zoom in on replay" onClick={() => player?.renderer.zoom(1.25)}>
          Zoom in
        </button>
        <button type="button" aria-label="Zoom out on replay" onClick={() => player?.renderer.zoom(0.8)}>
          Zoom out
        </button>
      </div>
      <p id="replay-canvas-help">
        Drag to pan. Focus preview: arrows pan, +/− zoom, F fits. The timeline supports arrow keys, Home and End.
      </p>
      <ReplayControls player={player} tick={view.tick} playing={view.playing} end={replay.checkpoint.tick} />
      <ReplayPartReadout
        document={replay}
        index={index}
        tick={view.tick}
        selected={selected}
        onSelect={(value) => {
          setSelected(value);
          if (player) {
            player.renderer.selected = replay.blueprint.design.parts[value].id;
            player.renderer.draw(view.tick);
          }
        }}
      />
      <p>
        Physics is reproduced at 60 fixed ticks per second. Motion interpolates 15 samples per second; signals retain
        their last sampled state.
      </p>
    </section>
  );
}
