import { PARTS, type Kind } from '../../shared/machine.ts';
import { libraryMetadata } from '../../kinetic/library-metadata.ts';

type Props = { kind: Kind; favorite: boolean; onFavorite: (kind: Kind) => void };

export function PartLibraryInfo({ kind, favorite, onFavorite }: Props) {
  const { purpose, material } = libraryMetadata(kind);
  const name = PARTS[kind].name;
  return (
    <div class="part-info">
      <details>
        <summary aria-label={'About ' + name}>About</summary>
        <p id={'part-purpose-' + kind}>{purpose}</p>
        <p id={'part-material-' + kind}>Material: {material ?? 'not specified'}.</p>
      </details>
      <button
        class="part-favorite"
        type="button"
        aria-label={'Favorite ' + name}
        aria-pressed={favorite}
        onClick={() => onFavorite(kind)}
      >
        {favorite ? '★' : '☆'}
      </button>
    </div>
  );
}
