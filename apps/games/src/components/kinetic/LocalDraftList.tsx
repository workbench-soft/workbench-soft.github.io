import type { LocalDraft } from '../../kinetic/local-draft-record.ts';

type Props = {
  room: string;
  drafts: LocalDraft[];
  busy: boolean;
  online: boolean;
  onOpen: (id: string) => void;
  onRemove: (draft: LocalDraft) => Promise<void>;
  onExport: (draft: LocalDraft) => void;
  onPublish: (draft: LocalDraft) => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};

export function LocalDraftList(props: Props) {
  return (
    <ul class="room-members">
      {props.drafts.map((draft) => {
        const current = props.room === 'local-' + draft.id;
        return (
          <li key={draft.id}>
            <span>
              {draft.backup.name} · Revision {draft.revision}
            </span>
            <button type="button" disabled={props.busy || current} onClick={() => props.onOpen(draft.id)}>
              {current ? 'Current local draft' : 'Open local draft'}
            </button>
            <button type="button" disabled={props.busy} onClick={() => props.onExport(draft)}>
              Export draft
            </button>
            <button
              type="button"
              disabled={props.busy || !props.online}
              onClick={() => {
                if (confirm('Publish a copy in a new private workshop?')) void props.act(() => props.onPublish(draft));
              }}
            >
              Publish private copy
            </button>
            <button
              type="button"
              disabled={props.busy || current}
              onClick={() => {
                if (confirm('Remove this local draft?')) void props.act(() => props.onRemove(draft));
              }}
            >
              Remove draft
            </button>
          </li>
        );
      })}
    </ul>
  );
}
