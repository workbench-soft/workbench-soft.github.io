import { ViewportButtons } from './ViewportControls';
import type { ReactNode } from 'react';
import { initialEditorStatus } from '../../../public/paint/modules/editor-status.js';

// Initial engine-owned status and viewport controls; the live viewport port mounts into the controls.
export function PaintStatusContents({
  status = initialEditorStatus.status,
  dimensions,
  controls,
}: {
  status?: ReactNode;
  dimensions?: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <>
      <span id="status" role="status">
        {status}
      </span>
      <span id="dimensions">{dimensions}</span>
      <div className="zoom-controls">
        {controls ?? <ViewportButtons />}
      </div>
    </>
  );
}

export function PaintStatusBar() {
  return (
    <footer data-paint-shell="status">
      <PaintStatusContents />
    </footer>
  );
}
