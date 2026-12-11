import type { ProgressBackup } from '../../kinetic/progress-backup-record.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
import { progressPanelCopy } from './progress-panel-copy.ts';

type Props = { backup: ProgressBackup; busy: boolean; onConfirm: () => void; onCancel: () => void };

export function ProgressBackupPreview({ backup, busy, onConfirm, onCancel }: Props) {
  const historical = new Set(backup.notebook.map((entry) => entry.key));
  const t = progressPanelCopy();
  const missions = countText(t.lang, backup.completed.length, t.missions);
  const records = countText(t.lang, historical.size, t.records);
  return (
    <section aria-label={t.previewAria} lang={t.lang}>
      <p>{fill(t.merge, { missions, records })}</p>
      <p>{t.personal}</p>
      <button type="button" disabled={busy} onClick={onConfirm}>
        {t.confirmImport}
      </button>
      <button type="button" disabled={busy} onClick={onCancel}>
        {t.cancelImport}
      </button>
    </section>
  );
}
