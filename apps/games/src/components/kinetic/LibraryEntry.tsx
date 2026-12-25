import { libraryEntryCopy } from '../../kinetic/library-entry-copy.ts';

export function LibraryEntry({ reason }: { reason: string }) {
  const copy = libraryEntryCopy();
  return (
    <section class="library-entry" lang={copy.lang}>
      <p>{copy.hint}</p>
      <output id="library-edit-reason" aria-live="off" lang="en" hidden={!reason}>
        {reason}
      </output>
    </section>
  );
}
