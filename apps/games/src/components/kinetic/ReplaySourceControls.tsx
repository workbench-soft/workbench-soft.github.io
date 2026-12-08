import { replayStudioCopy } from '../../kinetic/replay-studio-copy.ts';

type Props = {
  reason: string;
  busy: boolean;
  locale?: string;
  onCapture: () => void;
  onRead: (file: File) => void;
  onCancel: () => void;
};
export function ReplaySourceControls(p: Props) {
  const copy = replayStudioCopy(p.locale);
  const feedback = p.reason ? copy.reason(p.reason) : { text: copy.captureHelp, lang: copy.lang };
  return (
    <>
      <div class="replay-buttons" lang={copy.lang}>
        <button
          id="replay-capture-current"
          type="button"
          disabled={!!p.reason || p.busy}
          aria-describedby="replay-capture-help"
          onClick={p.onCapture}
        >
          {copy.capture}
        </button>
        <label class="replay-import">
          {copy.import}
          <input
            id="replay-import"
            type="file"
            accept=".json,application/json"
            disabled={p.busy}
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (file) p.onRead(file);
            }}
          />
        </label>
        {p.busy && (
          <button id="replay-cancel" type="button" onClick={p.onCancel}>
            {copy.cancel}
          </button>
        )}
      </div>
      <p id="replay-capture-help" lang={feedback.lang}>
        {feedback.text}
      </p>
    </>
  );
}
