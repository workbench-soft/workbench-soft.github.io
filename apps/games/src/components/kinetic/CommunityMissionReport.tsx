import { useState } from 'preact/hooks';
import { REPORT_REASONS, isReportReason, type ReportReason } from '../../shared/machine-community-rules.ts';

type Props = {
  signedIn: boolean;
  busy: boolean;
  onReport: (reason: ReportReason) => void;
};
export function CommunityMissionReport({ signedIn, busy, onReport }: Props) {
  const [reason, setReason] = useState<ReportReason | ''>('');
  return (
    <details>
      <summary>Report mission</summary>
      {signedIn ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (reason && !busy) onReport(reason);
          }}
        >
          <p>Report safety concerns. New reports may temporarily hide this mission for review.</p>
          <label>
            Reason for reporting
            <select
              required
              disabled={busy}
              value={reason}
              onChange={(event) => {
                const value = event.currentTarget.value;
                setReason(isReportReason(value) ? value : '');
              }}
            >
              <option value="">Choose a reason</option>
              {Object.entries(REPORT_REASONS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy || !reason}>
            Submit report
          </button>
        </form>
      ) : (
        <p>Sign in to your guest profile to report this mission.</p>
      )}
    </details>
  );
}
