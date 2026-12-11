import { useState } from 'preact/hooks';
import { REPORT_REASONS, isReportReason, type ReportReason } from '../../shared/machine-community-rules.ts';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';

type Props = {
  signedIn: boolean;
  busy: boolean;
  onReport: (reason: ReportReason) => void;
};
export function CommunityMissionReport({ signedIn, busy, onReport }: Props) {
  const [reason, setReason] = useState<ReportReason | ''>('');
  const { report: t, reasons } = communityBrowserCopy();
  return (
    <details>
      <summary>{t.summary}</summary>
      {signedIn ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (reason && !busy) onReport(reason);
          }}
        >
          <p>{t.intro}</p>
          <label>
            {t.reason}
            <select
              required
              disabled={busy}
              value={reason}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setReason(isReportReason(value) ? value : '');
              }}
            >
              <option value="">{t.choose}</option>
              {REPORT_REASONS.map((value) => (
                <option key={value} value={value}>
                  {reasons[value]}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy || !reason}>
            {t.submit}
          </button>
        </form>
      ) : (
        <p>{t.signIn}</p>
      )}
    </details>
  );
}
