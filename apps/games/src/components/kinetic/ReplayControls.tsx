import { useMemo } from 'preact/hooks';
import { replayPlaybackCopy } from '../../kinetic/replay-playback-copy.ts';
import type { ReplayPlayback } from '../../kinetic/replay-playback.ts';

export function ReplayControls({
  player,
  tick,
  playing,
  end,
  locale,
}: {
  player?: ReplayPlayback;
  tick: number;
  playing: boolean;
  end: number;
  locale?: string;
}) {
  const copy = useMemo(() => replayPlaybackCopy(locale), [locale]);
  return (
    <div class="replay-controls" lang={copy.lang}>
      <label htmlFor="replay-timeline">{copy.position}</label>
      <input
        id="replay-timeline"
        type="range"
        min={0}
        max={end}
        step={1}
        value={Math.round(tick)}
        aria-valuetext={copy.timeline(tick, end)}
        onInput={(e) => player?.seek(Number(e.currentTarget.value))}
      />
      <output id="replay-clock" aria-live="off">
        {copy.clock(tick, end)}
      </output>
      <div class="replay-buttons">
        <button
          id="replay-play"
          type="button"
          aria-pressed={playing}
          onClick={() => (playing ? player?.pause() : player?.play())}
        >
          {playing ? copy.pause : copy.play}
        </button>
        <button type="button" onClick={() => player?.seek(0)}>
          {copy.start}
        </button>
        <button type="button" aria-label={copy.previousLabel} onClick={() => player?.seek(tick - 4)}>
          {copy.previous}
        </button>
        <button type="button" aria-label={copy.nextLabel} onClick={() => player?.seek(tick + 4)}>
          {copy.next}
        </button>
        <label>
          {copy.speed}
          <select
            id="replay-speed"
            defaultValue="1"
            onChange={(e) => {
              if (player) player.speed = Number(e.currentTarget.value);
            }}
          >
            <option value="0.25">{copy.rate(0.25)}</option>
            <option value="0.5">{copy.rate(0.5)}</option>
            <option value="1">{copy.rate(1)}</option>
            <option value="2">{copy.rate(2)}</option>
          </select>
        </label>
      </div>
    </div>
  );
}
