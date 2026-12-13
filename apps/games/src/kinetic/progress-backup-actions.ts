import { fill } from './i18n/define.ts';
import { progressBackupCopy } from './progress-backup-copy.ts';
import { useEffect, useState } from 'preact/hooks';
import type { ProgressBackup } from './progress-backup-record.ts';

export type ProgressBackupActions = {
  onPreview: (file: File) => Promise<ProgressBackup>;
  onImport: (backup: ProgressBackup) => Promise<void>;
  onExport: () => Promise<void>;
  onClear: () => Promise<void>;
  onRecover: () => Promise<ProgressBackup | undefined>;
};

export function useProgressBackups(props: ProgressBackupActions) {
  const { onRecover } = props;
  const [preview, setPreview] = useState<ProgressBackup>();
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState(() => progressBackupCopy().checking);
  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    setStatus('');
    try {
      await action();
      setStatus(message);
    } catch (error) {
      const copy = progressBackupCopy();
      setStatus(fill(copy.roomRemains, { message: error instanceof Error ? error.message : copy.failed }));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let active = true;
    void onRecover()
      .then((backup) => {
        if (!active) return;
        setPreview(backup);
        setStatus(backup ? progressBackupCopy().interrupted : progressBackupCopy().ready);
      })
      .catch(() => {
        if (active) setStatus(progressBackupCopy().recoveryUnavailable);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [onRecover]);
  return { preview, setPreview, busy, status, act };
}
