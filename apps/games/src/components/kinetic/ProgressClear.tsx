type Props = {
  busy: boolean;
  confirming: boolean;
  onRequest: () => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ProgressClear({ busy, confirming, onRequest, onCancel, onConfirm }: Props) {
  return (
    <>
      <button type="button" disabled={busy} onClick={onRequest}>
        Clear progress on this device
      </button>
      {confirming && (
        <section aria-label="Confirm local progress deletion">
          <p>
            Delete local completion history and result notes? Export first to keep a copy. Projects and room progress
            stay.
          </p>
          <p>Verified room completions may return when you reopen that room.</p>
          <button type="button" disabled={busy} onClick={onConfirm}>
            Confirm clear local progress
          </button>
          <button type="button" disabled={busy} onClick={onCancel}>
            Keep local progress
          </button>
        </section>
      )}
    </>
  );
}
