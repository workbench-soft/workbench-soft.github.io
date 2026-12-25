import { linkLimitCopy } from '../../kinetic/link-limit-copy.ts';

// The technical link limit stays visible beside the part count, as P03 requires.
export function LinkLimit({ used, limit, locale }: { used: number; limit: number; locale?: string }) {
  const copy = linkLimitCopy(locale);
  return (
    <div class="field" lang={copy.lang}>
      {copy.label}{' '}
      <output id="link-count" aria-live="off">
        {used + ' / ' + limit}
      </output>
    </div>
  );
}
