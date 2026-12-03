import { FileActionButton } from './FileActionButton';

// Keep the engine-owned file picker and Recent trigger stable during command mounting.
export function PaintHeader() {
  return (
    <header data-paint-shell="header">
      <a className="brand" href="/" aria-label="Workbench Soft home">
        <img src="/paint/icon.svg" alt="" width={34} height={34} />
        <span>
          <small>WORKBENCH SOFT</small>
          <strong>
            Paint<span className="edition"> / Studio</span>
          </strong>
        </span>
      </a>
      <div className="commands" role="group" aria-label="File actions">
        <FileActionButton id="new" />
        <FileActionButton id="open" />
        <button
          id="recentFiles"
          type="button"
          aria-label="Recent files"
          aria-controls="recoveryPanel"
          aria-haspopup="dialog"
          aria-expanded={false}
          title="Recent files"
        >
          Recent
        </button>
        <input id="file" type="file" accept="image/*" hidden />
      </div>
      <div className="commands history" role="group" aria-label="History">
        <FileActionButton id="undo" disabled />
        <FileActionButton id="redo" disabled />
      </div>
      <div className="spacer" />
      <FileActionButton id="save" />
    </header>
  );
}
