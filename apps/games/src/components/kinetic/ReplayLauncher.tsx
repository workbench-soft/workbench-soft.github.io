export function ReplayLauncher({
  reason,
  opening,
  onOpen,
}: {
  reason: string;
  opening: boolean;
  onOpen: (capture: boolean) => void;
}) {
  return (
    <details class="replay-launcher" id="replay-details">
      <summary>Run replays</summary>
      <p>Capture a paused run, scrub its timeline, and save or export a replay.</p>
      <button
        id="replay-capture"
        type="button"
        disabled={!!reason}
        aria-disabled={opening || undefined}
        aria-describedby="replay-launch-help"
        onClick={() => {
          if (!opening) onOpen(true);
        }}
      >
        Capture replay
      </button>
      <button
        id="replay-open"
        type="button"
        aria-disabled={opening || undefined}
        onClick={() => {
          if (!opening) onOpen(false);
        }}
      >
        Open replay library
      </button>
      <output id="replay-launch-help">
        {opening ? 'Opening replay studio…' : reason || 'Ready to capture the current run.'}
      </output>
    </details>
  );
}
