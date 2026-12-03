import { PaintAiBootstrap } from './PaintAiBootstrap';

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
    </>
  );
}
