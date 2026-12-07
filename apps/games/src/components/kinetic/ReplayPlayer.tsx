import { useMemo, useState } from 'preact/hooks';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../../shared/machine-replay-index.ts';
import { useReplayPlayer } from '../../kinetic/replay-player-hook.ts';
import { replayCanvasKey } from '../../kinetic/replay-canvas-input.ts';
import { ReplayControls } from './ReplayControls.tsx';
import { ReplayPartReadout } from './ReplayPartReadout.tsx';
import { replayPlaybackCopy } from '../../kinetic/replay-playback-copy.ts';

export function ReplayPlayer({
  document: replay,
  index,
  locale,
}: {
  document: ReplayDocument;
  index: ReplayIndex;
  locale?: string;
}) {
  const copy = useMemo(() => replayPlaybackCopy(locale), [locale]);
  const { canvas, player, view, error } = useReplayPlayer(replay, index);
  const [selected, setSelected] = useState(0);
  return (
    <section lang={copy.lang} class="replay-player" aria-label={copy.preview}>
      {error && (
        <p role="alert" lang="en">
          {error}
        </p>
      )}
      <canvas
        id="replay-canvas"
        ref={canvas}
        tabIndex={0}
        aria-label={copy.canvas}
        aria-describedby="replay-canvas-help"
        onKeyDown={(e) => replayCanvasKey(e, player?.renderer)}
      />
      <div class="replay-buttons">
        <button type="button" onClick={() => player?.renderer.fit()}>
          {copy.fit}
        </button>
        <button type="button" aria-label={copy.zoomInLabel} onClick={() => player?.renderer.zoom(1.25)}>
          {copy.zoomIn}
        </button>
        <button type="button" aria-label={copy.zoomOutLabel} onClick={() => player?.renderer.zoom(0.8)}>
          {copy.zoomOut}
        </button>
      </div>
      <p id="replay-canvas-help">{copy.help}</p>
      <ReplayControls
        player={player}
        tick={view.tick}
        playing={view.playing}
        end={replay.checkpoint.tick}
        locale={copy.lang}
      />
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
      <p>{copy.physics}</p>
    </section>
  );
}
