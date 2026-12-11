import type { Kind } from '../../shared/machine.ts';
import { partDetail, partName } from '../../kinetic/part-name.ts';
import { libraryMetadata } from '../../kinetic/library-metadata.ts';
import { PartWorksWith } from './PartWorksWith.tsx';

type Props = { kind: Kind; favorite: boolean; onFavorite: (kind: Kind) => void; compact?: boolean };

export function PartLibraryInfo({ kind, favorite, onFavorite, compact = false }: Props) {
  const { purpose: english, material, dimensions } = libraryMetadata(kind);
  const purpose = partDetail(kind) ?? english;
  const name = partName(kind);
  const star = (
    <button
      class="part-favorite"
      type="button"
      aria-label={'Favorite ' + name}
      aria-pressed={favorite}
      onClick={() => onFavorite(kind)}
    >
      {favorite ? '★' : '☆'}
    </button>
  );
  return (
    <div class="part-info">
      <details>
        <summary aria-label={'About ' + name}>About</summary>
        <p id={'part-purpose-' + kind}>{purpose}</p>
        <p id={'part-material-' + kind}>Material: {material ?? 'not specified'}.</p>
        <p id={'part-size-' + kind}>{dimensions}</p>
        <PartWorksWith kind={kind} />
        {compact && star}
      </details>
      {!compact && star}
    </div>
  );
}
