import { replayLauncherCopy } from '../../kinetic/replay-launcher-copy.ts';

export function ReplayLauncher({
  reason,
  opening,
  onOpen,
  locale,
}: {
  reason: string;
  opening: boolean;
  onOpen: (capture: boolean) => void;
  locale?: string;
}) {
  const copy = replayLauncherCopy(locale);
  const feedback =
    !opening && reason ? copy.reason(reason) : { text: opening ? copy.opening : copy.ready, lang: copy.lang };
  return (
    <details class="replay-launcher" id="replay-details" lang={copy.lang}>
      <summary>{copy.title}</summary>
      <p>{copy.description}</p>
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
      <output id="replay-launch-help" lang={feedback.lang}>
        {feedback.text}
      </output>
    </details>
  );
}
