import { libraryEntryCopy } from '../../kinetic/library-entry-copy.ts';

type Props = { limited: boolean; reason: string; onFreeWorkshop?: () => void; mission?: boolean };

export function LibraryEntry({ limited, reason, onFreeWorkshop, mission = false }: Props) {
  const copy = libraryEntryCopy();
  if (mission && (!limited || !onFreeWorkshop)) return null;
  return (
    <section class="library-entry" lang={copy.lang}>
      {!mission && <p>{copy.hint}</p>}
      {limited && onFreeWorkshop && (
        <>
          {!mission && <p>{copy.limited}</p>}
          <button id="free-workshop" type="button" disabled={!!reason} onClick={onFreeWorkshop}>
            {copy.sandbox}
          </button>
        </>
      )}
      {!mission && (
        <output id="library-edit-reason" lang="en" hidden={!reason}>
          {reason}
        </output>
      )}
    </section>
  );
}
