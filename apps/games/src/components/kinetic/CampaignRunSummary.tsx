import { useEffect, useState } from 'preact/hooks';
import { loadCampaignRecords, type CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import { CampaignResultMetrics } from './CampaignResultMetrics.tsx';
import { campaignRunCopy } from './campaign-run-copy.ts';
import { countText } from './count-text.ts';

type Props = {
  level: number;
  won: boolean;
  canReplay: boolean;
  onReplay: () => void;
  onCheckpoint: () => Promise<void>;
  onOpenCheckpoints: () => void;
};
export function CampaignRunSummary({ level, won, canReplay, onReplay, onCheckpoint, onOpenCheckpoints }: Props) {
  const [record, setRecord] = useState<CampaignRecord>();
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const t = campaignRunCopy();
  async function save() {
    setSaving(true);
    setMessage('');
    try {
      await onCheckpoint();
      setMessage(t.saved);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.saveFailed);
    } finally {
      setSaving(false);
    }
  }
  useEffect(() => {
    let active = true;
    let revision = 0;
    const refresh = () => {
      const request = ++revision;
      void loadCampaignRecords(level)
        .then((records) => {
          if (active && request === revision) {
            setRecord(records.find((entry) => entry.level === level));
            setFailed(false);
          }
        })
        .catch(() => {
          if (active && request === revision) setFailed(true);
        });
    };
    refresh();
    window.addEventListener('kinetic-campaign-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('kinetic-campaign-updated', refresh);
    };
  }, [level]);
  return (
    <details class="campaign-run-summary">
      <summary>{t.summary}</summary>
      <p>
        {countText(t.lang, record?.attempts ?? 0, t.attempts)} · {countText(t.lang, record?.hintsUsed ?? 0, t.hints)}
      </p>
      {record?.bestParts !== undefined && <p>{countText(t.lang, record.bestParts, t.best)}</p>}
      {failed && <p>{t.unavailable}</p>}
      {record?.bestResult && <CampaignResultMetrics result={record.bestResult} />}
      <p>{t.retry}</p>
      <div class="campaign-run-actions">
        {won && (
          <button type="button" disabled={!canReplay} onClick={onReplay}>
            {t.replay}
          </button>
        )}
        <button type="button" disabled={!canReplay || saving} onClick={() => void save()}>
          {t.save}
        </button>
        <button type="button" onClick={onOpenCheckpoints}>
          {t.open}
        </button>
      </div>
      <output aria-live="polite">{message}</output>
    </details>
  );
}
