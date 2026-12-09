import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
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
import { replayStudioCopy } from '../../kinetic/replay-studio-copy.ts';

export function ReplayStudio({
  state,
  capture,
  onClose,
  locale,
}: {
  state: EditorState;
  capture: boolean;
  onClose: () => void;
  locale?: string;
}) {
  const copy = useMemo(() => replayStudioCopy(locale), [locale]);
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
  const feedback = view.message ? copy.message(view.message) : { text: copy.empty, lang: copy.lang };
  return (
    <dialog
      id="replay-dialog"
      ref={dialog}
      lang={copy.lang}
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
          <p class="eyebrow">{copy.eyebrow}</p>
          <h2 id="replay-title" tabIndex={-1} ref={title}>
            {copy.title}
          </h2>
        </div>
        <button id="replay-close" type="button" onClick={onClose}>
          {copy.close}
        </button>
      </div>
      <p id="replay-description">{copy.description}</p>
      <ReplaySourceControls
        reason={reason}
        locale={copy.lang}
        busy={busy}
        onCapture={openCapture}
        onRead={(file) => void session.current!.open(() => readReplayFile(file))}
        onCancel={() => session.current?.cancel()}
      />
      <p id="replay-status" role={view.status === 'error' ? 'alert' : 'status'} lang={feedback.lang}>
        {feedback.text}
      </p>
      {view.status === 'preparing' && <p aria-live="off">{copy.prepared(view.tick)}</p>}
      {view.document && view.index && (
        <>
          <ReplayPlayer key={view.generation} document={view.document} index={view.index} locale={copy.lang} />
          <p>{copy.result(view.document.blueprint.design.parts.length, view.document.checkpoint.phase)}</p>
          <ReplaySave document={view.document} busy={library.busy} onSave={library.save} locale={copy.lang} />
        </>
      )}
      <ReplayLibrary
        {...library}
        locale={copy.lang}
        onOpen={(entry) => void session.current!.open(async () => parseReplayDocument(entry.raw))}
        onRemove={library.remove}
        onRefresh={library.refresh}
      />
    </dialog>
  );
}
