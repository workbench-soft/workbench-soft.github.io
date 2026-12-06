import { useTutorialDialog } from '../../kinetic/tutorial-dialog.ts';
import type { TutorialCopy } from '../../kinetic/tutorial-copy.ts';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import { TutorialPreferences } from './TutorialPreferences.tsx';
import { TutorialPreview } from './TutorialPreview.tsx';
import { tutorialGuidanceCopy } from '../../kinetic/tutorial-guidance-copy.ts';

type Props = {
  session: TutorialSession;
  copy: TutorialCopy;
  request: number;
  onStart: (current: () => boolean) => Promise<void>;
  onResume: () => void;
};

export function TutorialWelcome({ session, copy, request, onStart, onResume }: Props) {
  const { dialog, close, closed, busy, opened, error, start, resume } = useTutorialDialog(
    request,
    copy,
    session.language,
    onStart,
    onResume,
  );
  const guidance = tutorialGuidanceCopy(session.language);
  return (
    <dialog
      ref={dialog}
      class="tutorial-dialog"
      aria-labelledby="tutorial-title"
      lang={session.language}
      onClose={closed}
    >
      <div class="tutorial-dialog-head">
        <span class="eyebrow">KINETIC / START HERE</span>
        <button type="button" onClick={close}>
          {copy.close}
        </button>
      </div>
      <h1 id="tutorial-title">{copy.headline}</h1>
      <p>{copy.intro}</p>
      {opened && <TutorialPreview copy={copy} />}
      <p class="tutorial-control-note">{guidance.illustration}</p>
      <TutorialPreferences session={session} copy={copy} busy={busy} />
      <p class="tutorial-control-note">{copy.controlsNote}</p>
      <div class="tutorial-welcome-actions">
        <button
          id="tutorial-start"
          type="button"
          class="primary"
          disabled={busy || !session.canLeave}
          onClick={() => void start()}
        >
          {busy ? copy.starting : session.record ? copy.restart : copy.start}
        </button>
        {session.record && (
          <button
            id="tutorial-resume"
            type="button"
            disabled={busy || (session.record.room !== session.editor.room && !session.canLeave)}
            onClick={resume}
          >
            {copy.resume}
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            close();
            document.getElementById('campaign-open')?.click();
          }}
        >
          {copy.campaign}
        </button>
      </div>
      {!session.canLeave && <p>{session.editor.running ? guidance.pauseBeforeLeaving : copy.pending}</p>}
      <output aria-live="polite">{error || (busy ? copy.starting : '')}</output>
    </dialog>
  );
}
