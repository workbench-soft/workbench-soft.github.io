import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { EditorState } from '../../kinetic/state.ts';
import { ReplaySession } from '../../kinetic/replay-session.ts';
import { captureReplay } from '../../kinetic/replay-capture.ts';
import { useReplayAvailability } from '../../kinetic/replay-availability.ts';
import { readReplayFile } from '../../kinetic/replay-file.ts';
import { parseReplayDocument } from '../../shared/machine-replay-document.ts';
import { useReplayLibrary } from '../../kinetic/replay-library-hook.ts';
import { ReplayPlayer } from './ReplayPlayer.tsx';
import { ReplaySave } from './ReplaySave.tsx';
import { ReplayLibrary } from './ReplayLibrary.tsx';
import { ReplaySourceControls } from './ReplaySourceControls.tsx';
import type { ReplayView } from '../../kinetic/replay-session.ts';
import { replayDialogKey } from '../../kinetic/replay-dialog-focus.ts';

export function ReplayStudio({
  state,
  capture,
  onClose,
}: {
  state: EditorState;
  capture: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    title = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<ReplayView>({ status: 'empty', tick: 0 });
  const session = useRef<ReplaySession | undefined>(undefined);
  session.current ??= new ReplaySession(setView);
  const library = useReplayLibrary(),
    busy = view.status === 'loading' || view.status === 'preparing';
  const reason = useReplayAvailability(state);
  const openCapture = () => void session.current!.open((signal) => captureReplay(state, signal));
  useLayoutEffect(() => {
    dialog.current?.showModal();
    title.current?.focus();
    if (capture) void session.current!.open((signal) => captureReplay(state, signal));
    return () => session.current?.dispose();
  }, [capture, state]);
  return (
    <dialog
      id="replay-dialog"
      ref={dialog}
      aria-labelledby="replay-title"
      aria-describedby="replay-description"
      onKeyDown={(event) => replayDialogKey(event, event.currentTarget)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div class="replay-heading">
        <div>
          <p class="eyebrow">KINETIC / REPLAY</p>
          <h2 id="replay-title" tabIndex={-1} ref={title}>
            Review the run
          </h2>
        </div>
        <button id="replay-close" type="button" onClick={onClose}>
          Close replay
        </button>
      </div>
      <p id="replay-description">
        A separate, read-only preview. Seek through a recorded run without moving parts or awarding progress.
      </p>
      <ReplaySourceControls
        reason={reason}
        busy={busy}
        onCapture={openCapture}
        onRead={(file) => void session.current!.open(() => readReplayFile(file))}
        onCancel={() => session.current?.cancel()}
      />
      <p id="replay-status" role={view.status === 'error' ? 'alert' : 'status'}>
        {view.message || 'Capture a paused run or import a replay file to begin.'}
      </p>
      {view.status === 'preparing' && <p aria-live="off">Prepared {view.tick} physics ticks.</p>}
      {view.document && view.index && (
        <>
          <ReplayPlayer key={view.generation} document={view.document} index={view.index} />
          <p>
            {view.document.blueprint.design.parts.length} parts ·{' '}
            {view.document.checkpoint.phase === 'victory'
              ? 'Recorded goal reproduced'
              : view.document.checkpoint.phase === 'timeout'
                ? 'Run limit reached'
                : 'Paused recording'}
          </p>
          <ReplaySave document={view.document} busy={library.busy} onSave={library.save} />
        </>
      )}
      <ReplayLibrary
        {...library}
        onOpen={(entry) => void session.current!.open(async () => parseReplayDocument(entry.raw))}
        onRemove={library.remove}
        onRefresh={library.refresh}
      />
    </dialog>
  );
}
