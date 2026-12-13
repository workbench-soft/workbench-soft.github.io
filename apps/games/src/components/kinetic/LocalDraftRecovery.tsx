import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import { LocalDraftHistory } from './LocalDraftHistory.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { localDraftsCopy } from './local-drafts-copy.ts';

type Props = {
  recovery?: BlueprintBackup;
  issues: { id: string; reason: string }[];
  busy: boolean;
  onExportRecovery: () => void;
  onSaveRecovery: () => Promise<void>;
  onDiscardRecovery: () => void;
  onHistory: (id: string) => Promise<LocalDraft[]>;
  onRecoverCorrupt: (id: string, revision: number) => Promise<void>;
  onRemoveCorrupt: (id: string) => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};
export function LocalDraftRecovery(p: Props) {
  const t = localDraftsCopy();
  return (
    <>
      {p.recovery && (
        <section aria-label={t.unsaved} lang={t.lang}>
          <p>{t.held}</p>
          <button type="button" onClick={p.onExportRecovery}>
            {t.exportEdit}
          </button>
          <button type="button" disabled={p.busy} onClick={() => void p.act(p.onSaveRecovery)}>
            {t.saveRecovery}
          </button>
          <button
            type="button"
            disabled={p.busy}
            onClick={() => {
              if (confirm(t.discardConfirm)) p.onDiscardRecovery();
            }}
          >
            {t.discard}
          </button>
        </section>
      )}
      {p.issues.map((issue) => (
        <section key={issue.id} aria-label={t.damaged} lang={t.lang}>
          <p>{fill(t.damagedNote, { id: issue.id })}</p>
          <LocalDraftHistory
            id={issue.id}
            busy={p.busy}
            onLoad={p.onHistory}
            onRestore={(revision) => p.onRecoverCorrupt(issue.id, revision)}
            act={p.act}
          />
          <button
            type="button"
            disabled={p.busy}
            onClick={() => {
              if (confirm(t.removeDamagedConfirm)) void p.act(() => p.onRemoveCorrupt(issue.id));
            }}
          >
            {t.removeDamaged}
          </button>
        </section>
      ))}
    </>
  );
}
