import { guestProfilePanelCopy } from './guest-profile-panel-copy.ts';

type Props = {
  busy: boolean;
  eligible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function GuestProfileLinkConfirmation({ busy, eligible, onConfirm, onCancel }: Props) {
  const t = guestProfilePanelCopy();
  return (
    <section aria-label={t.confirmLinkSection}>
      <p>{t.linkNote}</p>
      <button type="button" disabled={busy || !eligible} onClick={onConfirm}>
        {t.confirmLink}
      </button>
      <button type="button" disabled={busy} onClick={onCancel}>
        {t.cancelLink}
      </button>
    </section>
  );
}
