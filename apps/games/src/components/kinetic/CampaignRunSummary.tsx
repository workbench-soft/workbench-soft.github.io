import { useEffect, useState } from 'preact/hooks';
import { loadCampaignRecords, type CampaignRecord } from '../../kinetic/campaign-notebook.ts';
import { CampaignResultMetrics } from './CampaignResultMetrics.tsx';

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
  async function save() {
    setSaving(true);
    setMessage('');
    try {
      await onCheckpoint();
      setMessage('Checkpoint saved on this device.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save checkpoint.');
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
      <summary>Attempts and saved design</summary>
      <p>
        {record?.attempts ?? 0} recorded attempts · {record?.hintsUsed ?? 0} hints used
      </p>
      {record?.bestParts !== undefined && (
        <p>
          Best successful design: {record.bestParts} placed {record.bestParts === 1 ? 'part' : 'parts'}.
        </p>
      )}
      {failed && <p>Attempt history unavailable on this device.</p>}
      {record?.bestResult && <CampaignResultMetrics result={record.bestResult} />}
      <p>Retry keeps your blueprint. Local autosave preserves committed edits; named backups keep a checkpoint.</p>
      {won && (
        <button type="button" disabled={!canReplay} onClick={onReplay}>
          Replay this design
        </button>
      )}
      <button type="button" disabled={!canReplay || saving} onClick={() => void save()}>
        Save a design checkpoint
      </button>
      <button type="button" onClick={onOpenCheckpoints}>
        Open saved checkpoints
      </button>
      <output aria-live="polite">{message}</output>
    </details>
  );
}
