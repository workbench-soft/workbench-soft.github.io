import { useCallback, useRef, useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { partDetail, partName } from '../../kinetic/part-name.ts';
import { materialName } from '../../kinetic/part-terms-copy.ts';
import { libraryMetadata } from '../../kinetic/library-metadata.ts';
import { updateFeedback } from '../../kinetic/feedback-ui.ts';
import { lazyContentCopy } from './lazy-content-copy.ts';
import { AboutDetail, AboutWindow } from './part-about-lazy.ts';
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
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  // The window is usually here already; the button waits for it, so focus always has somewhere to go.
  const show = () =>
    AboutWindow.load().then(
      () => setOpen(true),
      () => updateFeedback('notice', lazyContentCopy().failed),
    );
  const star = (inPanel = false) => (
    <button
      class="part-favorite"
      type="button"
      aria-label={fill(t.favorite, { name })}
      aria-pressed={favorite}
      aria-hidden={!inPanel && open ? true : undefined}
      tabIndex={!inPanel && open ? -1 : undefined}
      onClick={() => onFavorite?.(kind)}
    >
      {favorite ? '★' : '☆'}
    </button>
  );
  const description = (
    <>
      <p id={'part-purpose-' + kind}>{purpose}</p>
      <div class="part-about-specs">
        <p id={'part-material-' + kind}>
          {fill(t.material, { material: material ? materialName(material) : t.unspecified })}
        </p>
        <p id={'part-size-' + kind}>{dimensions}</p>
      </div>
    </>
  );
  if (descriptionOnly)
    return (
      <div class="part-about-content" lang={t.lang}>
        <AboutDetail.Content kind={kind} description={description} />
      </div>
    );
  return (
    <div class="part-info" lang={t.lang}>
      <div class="part-info-controls">
        <button
          ref={trigger}
          class="part-about-trigger"
          type="button"
          aria-label={fill(t.aboutNamed, { name })}
          aria-expanded={open}
          aria-controls={open ? 'part-about-' + kind : undefined}
          onClick={() => void show()}
        >
          {t.about}
        </button>
        {!compact && star()}
      </div>
      {!open && <div hidden>{description}</div>}
      {open && (
        <AboutWindow.Content kind={kind} trigger={trigger} onClose={close} description={description}>
          {onFavorite && star(true)}
        </AboutWindow.Content>
      )}
    </div>
  );
}
