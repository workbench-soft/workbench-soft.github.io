import type { ReplayPlayback } from '../../kinetic/replay-playback.ts';

export function ReplayControls({
  player,
  tick,
  playing,
  end,
}: {
  player?: ReplayPlayback;
  tick: number;
  playing: boolean;
  end: number;
}) {
  return (
    <div class="replay-controls">
      <label htmlFor="replay-timeline">Replay position</label>
      <input
        id="replay-timeline"
        type="range"
        min={0}
        max={end}
        step={1}
        value={Math.round(tick)}
        aria-valuetext={`${(tick / 60).toFixed(2)} seconds of ${(end / 60).toFixed(2)} seconds`}
        onInput={(e) => player?.seek(Number(e.currentTarget.value))}
      />
      <output id="replay-clock" aria-live="off">
        {(tick / 60).toFixed(2)} / {(end / 60).toFixed(2)} s · tick {Math.floor(tick)}
      </output>
      <div class="replay-buttons">
        <button
          id="replay-play"
          type="button"
          aria-pressed={playing}
          onClick={() => (playing ? player?.pause() : player?.play())}
        >
          {playing ? 'Pause preview' : 'Play preview'}
        </button>
        <button type="button" onClick={() => player?.seek(0)}>
          Start
        </button>
        <button type="button" aria-label="−4 ticks, previous preview sample" onClick={() => player?.seek(tick - 4)}>
          −4 ticks
        </button>
        <button type="button" aria-label="+4 ticks, next preview sample" onClick={() => player?.seek(tick + 4)}>
          +4 ticks
        </button>
        <label>
          Playback speed
          <select
            id="replay-speed"
            defaultValue="1"
            onChange={(e) => {
              if (player) player.speed = Number(e.currentTarget.value);
            }}
          >
            <option value="0.25">0.25×</option>
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
          </select>
        </label>
      </div>
    </div>
  );
}
