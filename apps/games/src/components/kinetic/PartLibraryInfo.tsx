import type { Kind } from '../../shared/machine.ts';
import { partDetail, partName } from '../../kinetic/part-name.ts';
import { materialName } from '../../kinetic/part-terms-copy.ts';
import { libraryMetadata } from '../../kinetic/library-metadata.ts';
import { PartWorksWith } from './PartWorksWith.tsx';
import { fill } from '../../kinetic/i18n/define.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

type Props = {
  kind: Kind;
  favorite?: boolean;
  onFavorite?: (kind: Kind) => void;
  compact?: boolean;
  descriptionOnly?: boolean;
};

export function PartLibraryInfo({ kind, favorite = false, onFavorite, compact = false, descriptionOnly }: Props) {
  const { purpose: english, material, dimensions } = libraryMetadata(kind);
  const purpose = partDetail(kind) ?? english;
  const name = partName(kind);
  const t = partsPanelCopy();
  const star = (
    <button
      class="part-favorite"
      type="button"
      aria-label={fill(t.favorite, { name })}
      aria-pressed={favorite}
      onClick={() => onFavorite?.(kind)}
    >
      {favorite ? '★' : '☆'}
    </button>
  );
  const description = (
    <>
      <p id={'part-purpose-' + kind}>{purpose}</p>
      <p id={'part-material-' + kind}>
        {fill(t.material, { material: material ? materialName(material) : t.unspecified })}
      </p>
      <p id={'part-size-' + kind}>{dimensions}</p>
      <PartWorksWith kind={kind} />
    </>
  );
  if (descriptionOnly)
    return (
      <div class="part-info" lang={t.lang}>
        {description}
      </div>
    );
  return (
    <div class="part-info" lang={t.lang}>
      <details>
        <summary aria-label={fill(t.aboutNamed, { name })}>{t.about}</summary>
        {description}
        {compact && star}
      </details>
      {!compact && star}
    </div>
  );
}
