import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import { LocalDraftHistory } from './LocalDraftHistory.tsx';
import { BlueprintPreview } from './BlueprintPreview.tsx';
import { getLevel } from '../../shared/machine-levels.ts';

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
  return (
    <ul class="room-members">
      {p.drafts.map((draft) => {
        const current = p.room === 'local-' + draft.id;
        return (
          <li key={draft.id}>
            <BlueprintPreview backup={draft.backup} />
            <span>
              {draft.backup.name} · Revision {draft.revision}
            </span>
            <small>{getLevel(draft.backup.level)?.title ?? 'Free workshop'}</small>
            <small>
              {new Date(draft.backup.savedAt).toLocaleString()} · {draft.backup.design.parts.length} parts
            </small>
            <button type="button" disabled={p.busy || current} onClick={() => p.onOpen(draft.id)}>
              {current ? 'Current local project' : 'Open local project'}
            </button>
            <button type="button" disabled={p.busy} onClick={() => p.onExport(draft)}>
              Export project
            </button>
            <button
              type="button"
              disabled={p.busy}
              onClick={() => {
                const name = prompt('Rename local project', draft.backup.name);
                if (name !== null) void p.act(() => p.onRename(draft, name));
              }}
            >
              Rename project
            </button>
            <button type="button" disabled={p.busy} onClick={() => void p.act(() => p.onDuplicate(draft))}>
              Duplicate project
            </button>
            <button
              type="button"
              disabled={p.busy || !p.online}
              onClick={() => {
                if (confirm('Publish this saved revision as a new private workshop?'))
                  void p.act(() => p.onPublish(draft));
              }}
            >
              Publish private copy
            </button>
            <button
              type="button"
              disabled={p.busy}
              onClick={() => {
                if (confirm('Remove this local project and its revision history? Export a copy first to keep it.'))
                  void p.act(() => p.onRemove(draft));
              }}
            >
              Remove project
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
