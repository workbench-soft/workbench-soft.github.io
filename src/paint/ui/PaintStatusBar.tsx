import { ViewportButtons } from './ViewportControls';
import type { ReactNode } from 'react';
import { initialEditorStatus } from '../../../public/paint/modules/editor-status.js';
import { uiText } from './ui-text';

// Initial engine-owned status and viewport controls; the live viewport port mounts into the controls.
export function PaintStatusContents({
  status = (
    <span id="status" role="status">
      {initialEditorStatus.status}
    </span>
  ),
  dimensions,
  controls,
}: {
  status?: ReactNode;
  dimensions?: ReactNode;
  controls?: ReactNode;
}) {
  const text = uiText().dialog;
  return (
    <>
      {status}
      <span id="photoDropHint" data-wbs-theme="dark">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
        <span>{text.dropHint}</span>
      </span>
      <span id="dimensions">{dimensions}</span>
      <div className="zoom-controls">{controls ?? <ViewportButtons />}</div>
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
