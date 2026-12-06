import type { CorrectionCopy } from './color-correction-copy-en';

type Props = {
  copy: CorrectionCopy;
  busy: boolean;
  autoBusy: boolean;
  dirty: boolean;
  reset: () => void;
  cancel: () => void;
  apply: () => void;
};

export function CorrectionPanelFooter({ copy, busy, autoBusy, dirty, reset, cancel, apply }: Props) {
  return (
    <div className="dialog-actions">
      <button type="button" disabled={busy} onClick={reset}>
        {copy.reset}
      </button>
      <button type="button" disabled={busy} onClick={cancel}>
        {copy.cancel}
      </button>
      <button type="button" disabled={busy || autoBusy || !dirty} onClick={apply}>
        {copy.apply}
      </button>
    </div>
  );
}
