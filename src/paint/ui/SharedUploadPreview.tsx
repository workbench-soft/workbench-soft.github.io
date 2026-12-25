import { sharedBytes, sharePreviewReasons } from '../collaboration/shared-room-input';
import type { SharePreview } from '../collaboration/shared-room-types';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

export function SharedUploadPreview({ preview, loading = false }: { preview: SharePreview | null; loading?: boolean }) {
  const { room } = uiText();
  if (!preview) return <p role="status">{loading ? room.previewLoading : room.previewNone}</p>;
  return (
    <section className="shared-upload-preview" aria-label={room.preview}>
      <h3>{room.artwork}</h3>
      <dl>
        <div>
          <dt>{room.canvas}</dt>
          <dd>{fill(room.pixels, preview.width, preview.height)}</dd>
        </div>
        <div>
          <dt>{room.layers}</dt>
          <dd>{fill(room.hiddenLayers, preview.layers)}</dd>
        </div>
        <div>
          <dt>{room.size}</dt>
          <dd>{translate(sharedBytes(preview.bytes)).text}</dd>
        </div>
        {Boolean(preview.originals) && (
          <div>
            <dt>{room.originals}</dt>
            <dd>{fill(room.offCanvas, preview.originals ?? 0)}</dd>
          </div>
        )}
        {Boolean(preview.adjustments) && (
          <div>
            <dt>{room.adjustments}</dt>
            <dd>{fill(room.disabledAdjustments, preview.adjustments ?? 0)}</dd>
          </div>
        )}
        {Boolean(preview.correctionMasks) && (
          <div>
            <dt>{room.masks}</dt>
            <dd>
              {preview.correctionMasks} ({translate(sharedBytes(preview.correctionMaskBytes ?? 0)).text})
            </dd>
          </div>
        )}
        {Boolean(preview.textLayers) && (
          <div>
            <dt>{room.textLayers}</dt>
            <dd>{preview.textLayers}</dd>
          </div>
        )}
      </dl>
      {preview.reason && <p role="alert">{translate(sharePreviewReasons[preview.reason]).text}</p>}
    </section>
  );
}
