import { sharedBytes, sharePreviewReasons } from '../collaboration/shared-room-input';
import type { SharePreview } from '../collaboration/shared-room-types';

export function SharedUploadPreview({ preview, loading = false }: { preview: SharePreview | null; loading?: boolean }) {
  if (!preview)
    return <p role="status">{loading ? 'Preparing an upload preview…' : 'No upload preview is available.'}</p>;
  return (
    <section className="shared-upload-preview" aria-label="Upload preview">
      <h3>Artwork to upload</h3>
      <dl>
        <div>
          <dt>Canvas</dt>
          <dd>
            {preview.width} × {preview.height} pixels
          </dd>
        </div>
        <div>
          <dt>Layers</dt>
          <dd>{preview.layers}, including hidden layers</dd>
        </div>
        <div>
          <dt>Artwork size</dt>
          <dd>{sharedBytes(preview.bytes)}</dd>
        </div>
      </dl>
      {preview.reason && <p role="alert">{sharePreviewReasons[preview.reason]}</p>}
    </section>
  );
}
