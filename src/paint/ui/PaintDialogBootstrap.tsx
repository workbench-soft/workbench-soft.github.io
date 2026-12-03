import { PaintAiBootstrap } from './PaintAiBootstrap';
import { ExportFields } from './ExportFields';
import { initialExportValues } from './export-values';

const noop = () => {};

export function PaintDialogBootstrap() {
  return (
    <>
      <dialog id="recoveryPanel" aria-labelledby="recentTitle" data-paint-bootstrap="">
        <div className="recent-heading">
          <h2 id="recentTitle">Recent files</h2>
          <button id="recentClose" aria-label="Close recent files" autoFocus>
            Close
          </button>
        </div>
        <p id="recentMessage" className="guide" role="status">
          Loading recent projects…
        </p>
        <ul id="recentList" aria-label="Recent projects" />
        <button id="recentMore" hidden>
          Show more projects
        </button>
        <div className="recent-settings">
          <label className="check">
            <input id="recoveryEnabled" type="checkbox" defaultChecked /> Automatically save projects locally
          </label>
          <button id="resetOriginal" disabled>
            Revert to original
          </button>
        </div>
      </dialog>
      <PaintAiBootstrap />
      <dialog id="exportDialog" aria-labelledby="exportTitle" data-paint-bootstrap="">
        <div className="eyebrow">Finish your work</div>
        <h2 id="exportTitle">Export image</h2>
        <p className="guide">Create a new image file. Your original canvas stays unchanged.</p>
        <form id="exportForm">
          <ExportFields values={initialExportValues} change={noop} scale={noop} bootstrap />
          <p id="exportError" role="alert" />
          <div className="dialog-actions">
            <button id="exportCancel" type="button">
              Cancel
            </button>
            <button id="exportConfirm" className="primary" type="submit">
              Download image
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
