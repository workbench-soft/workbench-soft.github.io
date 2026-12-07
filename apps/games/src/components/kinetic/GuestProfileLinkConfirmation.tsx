type Props = {
  busy: boolean;
  eligible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function GuestProfileLinkConfirmation({ busy, eligible, onConfirm, onCancel }: Props) {
  return (
    <section aria-label="Confirm workshop link">
      <p>
        This participant’s past and future earned credits go to this profile. You can unlink this workshop later.
      </p>
      <button type="button" disabled={busy || !eligible} onClick={onConfirm}>
        Confirm link workshop
      </button>
      <button type="button" disabled={busy} onClick={onCancel}>
        Cancel link
      </button>
    </section>
  );
}
