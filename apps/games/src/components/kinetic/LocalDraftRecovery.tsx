import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import { LocalDraftHistory } from './LocalDraftHistory.tsx';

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
  return (
    <>
      {p.recovery && (
        <section aria-label="Unsaved local edit">
          <p>Your attempted edit is held in this tab. Export it or save a separate project before closing the tab.</p>
          <button type="button" onClick={p.onExportRecovery}>
            Export attempted edit
          </button>
          <button type="button" disabled={p.busy} onClick={() => void p.act(p.onSaveRecovery)}>
            Save separate recovery project
          </button>
          <button
            type="button"
            disabled={p.busy}
            onClick={() => {
              if (confirm('Discard the attempted edit and keep the saved project?')) p.onDiscardRecovery();
            }}
          >
            Discard attempted edit
          </button>
        </section>
      )}
      {p.issues.map((issue) => (
        <section key={issue.id} aria-label="Damaged local project">
          <p>Project {issue.id} could not be read. Other projects remain available.</p>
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
              if (confirm('Remove this damaged local project and its saved revisions?'))
                void p.act(() => p.onRemoveCorrupt(issue.id));
            }}
          >
            Remove damaged project
          </button>
        </section>
      ))}
    </>
  );
}
