import { libraryEntryCopy } from '../../kinetic/library-entry-copy.ts';

type Props = { limited: boolean; reason: string; onFreeWorkshop?: () => void };

export function LibraryEntry({ limited, reason, onFreeWorkshop }: Props) {
  const copy = libraryEntryCopy();
  return (
    <section class="library-entry" lang={copy.lang}>
      <p>{copy.hint}</p>
      {limited && onFreeWorkshop && (
        <>
          <p>{copy.limited}</p>
          <button id="free-workshop" type="button" disabled={!!reason} onClick={onFreeWorkshop}>
            {copy.sandbox}
          </button>
        </>
      )}
      <p id="library-edit-reason" role="status" lang="en" hidden={!reason}>
        {reason}
      </p>
    </section>
  );
}
