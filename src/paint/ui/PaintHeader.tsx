import type { ReactNode, Ref } from 'react';
import { FileActionButton } from './FileActionButton';
import type { FileActionId } from './file-toolbar-types';
import { uiLanguage, uiText } from './ui-text';

type Props = {
  renderAction?: (id: FileActionId) => ReactNode;
  recentOpen?: boolean;
  toggleRecent?: () => void;
  openFile?: (file: File) => unknown;
  filePicker?: Ref<HTMLInputElement>;
  sharedProject?: ReactNode;
};

const initialAction = (id: FileActionId) => <FileActionButton id={id} disabled={id === 'undo' || id === 'redo'} />;

export function PaintHeaderContents({
  renderAction = initialAction,
  recentOpen = false,
  toggleRecent,
  openFile,
  filePicker,
  sharedProject,
}: Props) {
  const text = uiText().dialog;
  return (
    <>
      <a className="brand" href="/" aria-label={text.home}>
        <img src="/paint/icon.svg" alt="" width={34} height={34} />
        <span>
          <small>WORKBENCH SOFT</small>
          <strong role="heading" aria-level={1}>
            Paint<span className="edition"> / Studio</span>
          </strong>
        </span>
      </a>
      <div className="commands" lang={uiLanguage()} role="group" aria-label={text.files}>
        {renderAction('new')}
        {renderAction('open')}
        <button
          id="recentFiles"
          type="button"
          data-paint-react={toggleRecent ? '' : undefined}
          aria-label={text.recentFiles}
          aria-controls={recentOpen || !toggleRecent ? 'recoveryPanel' : undefined}
          aria-haspopup="dialog"
          aria-expanded={recentOpen}
          title={text.recentFiles}
          onClick={toggleRecent}
        >
          {text.recent}
        </button>
        <input
          ref={filePicker}
          id="file"
          type="file"
          accept="image/*"
          hidden
          onChange={
            openFile
              ? (event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = '';
                  if (file) openFile(file);
                }
              : undefined
          }
        />
      </div>
      <div className="commands history" lang={uiLanguage()} role="group" aria-label={text.history}>
        {renderAction('undo')}
        {renderAction('redo')}
      </div>
      <div className="spacer" />
      {sharedProject}
      {renderAction('save')}
    </>
  );
}

export function PaintHeader() {
  return (
    <header data-paint-shell="header">
      <PaintHeaderContents />
    </header>
  );
}
