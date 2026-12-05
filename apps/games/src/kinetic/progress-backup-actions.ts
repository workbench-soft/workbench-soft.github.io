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
  const [status, setStatus] = useState('Checking saved progress…');
  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    setStatus('');
    try {
      await action();
      setStatus(message);
    } catch (error) {
      setStatus(
        (error instanceof Error ? error.message : 'Progress operation failed.') + ' Room progress remains available.',
      );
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
        setStatus(
          backup
            ? 'An interrupted import is ready to retry. Confirm to finish merging.'
            : 'Progress backups are ready.',
        );
      })
      .catch(() => {
        if (active) setStatus('Saved progress recovery is unavailable. Retry after checking device storage.');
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
