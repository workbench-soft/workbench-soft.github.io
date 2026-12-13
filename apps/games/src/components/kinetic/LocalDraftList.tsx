import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import { LocalDraftHistory } from './LocalDraftHistory.tsx';
import { BlueprintPreview } from './BlueprintPreview.tsx';
import { missionTitle } from '../../kinetic/mission-level-text.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { countText } from './count-text.ts';
import { localDraftsCopy } from './local-drafts-copy.ts';

export type DraftActions = {
  onOpen: (id: string) => void;
  onRemove: (draft: LocalDraft) => Promise<void>;
  onExport: (draft: LocalDraft) => void;
  onPublish: (draft: LocalDraft) => Promise<void>;
  onRename: (draft: LocalDraft, name: string) => Promise<void>;
  onDuplicate: (draft: LocalDraft) => Promise<void>;
  onHistory: (id: string) => Promise<LocalDraft[]>;
  onRestore: (draft: LocalDraft, revision: number) => Promise<void>;
};
type Props = DraftActions & {
  room: string;
  drafts: LocalDraft[];
  busy: boolean;
  online: boolean;
  act: (action: () => Promise<void>) => Promise<void>;
};

export function LocalDraftList(p: Props) {
  const t = localDraftsCopy();
  return (
    <ul class="room-members" lang={t.lang}>
      {p.drafts.map((draft) => {
        const current = p.room === 'local-' + draft.id;
        return (
          <li key={draft.id}>
            <BlueprintPreview backup={draft.backup} />
            <span>{fill(t.nameRevision, { name: draft.backup.name, revision: draft.revision })}</span>
            <small>{missionTitle(draft.backup.level) ?? t.freeWorkshop}</small>
            <small>
              {new Date(draft.backup.savedAt).toLocaleString()} ·{' '}
              {countText(t.lang, draft.backup.design.parts.length, t.parts)}
            </small>
            <button type="button" disabled={p.busy || current} onClick={() => p.onOpen(draft.id)}>
              {current ? t.current : t.open}
            </button>
            <button type="button" disabled={p.busy} onClick={() => p.onExport(draft)}>
              {t.export}
            </button>
            <button
              type="button"
              disabled={p.busy}
              onClick={() => {
                const name = prompt(t.renamePrompt, draft.backup.name);
                if (name !== null) void p.act(() => p.onRename(draft, name));
              }}
            >
              {t.rename}
            </button>
            <button type="button" disabled={p.busy} onClick={() => void p.act(() => p.onDuplicate(draft))}>
              {t.duplicate}
            </button>
            <button
              type="button"
              disabled={p.busy || !p.online}
              onClick={() => {
                if (confirm(t.publishConfirm)) void p.act(() => p.onPublish(draft));
              }}
            >
              {t.publish}
            </button>
            <button
              type="button"
              disabled={p.busy}
              onClick={() => {
                if (confirm(t.removeConfirm)) void p.act(() => p.onRemove(draft));
              }}
            >
              {t.remove}
            </button>
            <LocalDraftHistory
              id={draft.id}
              revision={draft.revision}
              busy={p.busy}
              onLoad={p.onHistory}
              onRestore={(revision) => p.onRestore(draft, revision)}
              act={p.act}
            />
          </li>
        );
      })}
    </ul>
  );
}
