import { useTutorialDialog } from '../../kinetic/tutorial-dialog.ts';
import type { TutorialCopy } from '../../kinetic/tutorial-copy.ts';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import type { StarterExample } from '../../kinetic/starter-examples.ts';
import { TutorialPreferences } from './TutorialPreferences.tsx';
import { TutorialReset } from './TutorialReset.tsx';
import { TutorialPreview } from './TutorialPreview.tsx';
import { StarterModes } from './StarterModes.tsx';
import { LandingSlot } from './LandingSlot.tsx';
import { KineticPrivacyLink } from './KineticPrivacyLink.tsx';
import { tutorialGuidanceCopy } from '../../kinetic/tutorial-guidance-copy.ts';

type Props = {
  session: TutorialSession;
  copy: TutorialCopy;
  request: number;
  onStart: (current: () => boolean) => Promise<void>;
  onResume: () => void;
  onWorkshop: (example: StarterExample | 'blank', current: () => boolean) => Promise<void>;
};
export function TutorialWelcome({ session, copy, request, onStart, onResume, onWorkshop }: Props) {
  const { dialog, close, closed, busy, opened, error, start, resume } = useTutorialDialog(
    request,
    copy,
    session.language,
    onStart,
    onResume,
  );
  const guidance = tutorialGuidanceCopy(session.language);
  const campaign = () => {
    close();
    document.getElementById('campaign-open')?.click();
  };
  return (
    <dialog
      ref={dialog}
      class="tutorial-dialog"
      aria-labelledby="starter-heading"
      lang={session.language === 'ru' ? 'ru' : navigator.language}
      onClose={closed}
    >
      <div class="tutorial-dialog-head">
        <span class="eyebrow">KINETIC / START HERE</span>
        <button type="button" disabled={busy} onClick={close}>
          {copy.close}
        </button>
      </div>
      <LandingSlot
        session={session}
        busy={busy}
        opened={opened}
        onClose={close}
        onCampaign={campaign}
        onLaunch={start}
      />
      <TutorialReset key={request} session={session} busy={busy} />
      <StarterModes
        language={session.language === 'ru' ? 'ru' : navigator.language}
        busy={busy || !session.canLeave}
        onLearn={() => void start()}
        onCampaign={campaign}
        onBlank={() => void start((current) => onWorkshop('blank', current))}
        onExample={(example) => void start((current) => onWorkshop(example, current))}
      />
      <details class="starter-guide-options" lang={session.language}>
        <summary>{copy.headline}</summary>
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
        </div>
      </details>
      {!session.canLeave && <p>{session.editor.running ? guidance.pauseBeforeLeaving : copy.pending}</p>}
      <KineticPrivacyLink locale={session.language} />
      <output aria-live="polite">{error || (busy ? copy.starting : '')}</output>
    </dialog>
  );
}
