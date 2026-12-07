type Props = {
  reason: string;
  busy: boolean;
  onCapture: () => void;
  onRead: (file: File) => void;
  onCancel: () => void;
};
export function ReplaySourceControls(p: Props) {
  return (
    <>
      <div class="replay-buttons">
        <button
          id="replay-capture-current"
          type="button"
          disabled={!!p.reason || p.busy}
          aria-describedby="replay-capture-help"
          onClick={p.onCapture}
        >
          Capture current run
        </button>
        <label class="replay-import">
          Import replay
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
            Cancel preparation
          </button>
        )}
      </div>
      <p id="replay-capture-help">{p.reason || 'Capture includes the blueprint and recorded control inputs.'}</p>
    </>
  );
}
