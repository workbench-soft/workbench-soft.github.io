import { emptyBoardCopy } from '../../kinetic/empty-board-copy.ts';

type Props = { language: string; onOpen: () => void; onDismiss: () => void };

export function EmptyBoardHint({ language, onOpen, onDismiss }: Props) {
  const copy = emptyBoardCopy(language);
  return (
    <section class="starter-hint empty-board-hint" lang={copy.lang} aria-labelledby="empty-board-title">
      <h2 id="empty-board-title">{copy.title}</h2>
      <p>{copy.tip}</p>
      <div class="starter-hint-actions">
        <button id="empty-board-open" type="button" class="primary" onClick={onOpen}>
          <span aria-hidden="true">＋ </span>
          {copy.open}
        </button>
        <button id="empty-board-dismiss" type="button" onClick={onDismiss}>
          {copy.dismiss}
        </button>
      </div>
    </section>
  );
}
