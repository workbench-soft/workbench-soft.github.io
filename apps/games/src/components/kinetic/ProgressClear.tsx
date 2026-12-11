import { progressPanelCopy } from './progress-panel-copy.ts';

type Props = {
  busy: boolean;
  confirming: boolean;
  onRequest: () => void;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ProgressClear({ busy, confirming, onRequest, onCancel, onConfirm }: Props) {
  const t = progressPanelCopy();
  return (
    <>
      <button type="button" disabled={busy} onClick={onRequest}>
        {t.clear}
      </button>
      {confirming && (
        <section aria-label={t.clearAria} lang={t.lang}>
          <p>{t.clearWarn}</p>
          <p>{t.clearReturn}</p>
          <button type="button" disabled={busy} onClick={onConfirm}>
            {t.confirmClear}
          </button>
          <button type="button" disabled={busy} onClick={onCancel}>
            {t.keep}
          </button>
        </section>
      )}
    </>
  );
}
