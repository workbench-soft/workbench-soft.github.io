import { useState } from 'preact/hooks';
import type { TutorialSession } from '../../kinetic/tutorial-session.ts';
import { tutorialCopy } from '../../kinetic/tutorial-copy.ts';
import { launchTutorial, leaveTutorial, resumeTutorial } from '../../kinetic/tutorial-launch.ts';
import { showTutorialTarget } from '../../kinetic/tutorial-target.ts';
import { TutorialGuide } from './TutorialGuide.tsx';
import { TutorialWelcome } from './TutorialWelcome.tsx';
import { tutorialRecovery } from '../../kinetic/tutorial-guidance.ts';
import { tutorialGuidanceCopy } from '../../kinetic/tutorial-guidance-copy.ts';
import { useTutorialFocus } from '../../kinetic/tutorial-focus.ts';
import { openStarterWorkshop } from '../../kinetic/starter-launch.ts';

type Props = { session: TutorialSession; request: number; revision: number };

export function TutorialApp({ session, request }: Props) {
  const copy = tutorialCopy(session.language);
  const record = session.record;
  const guidance = tutorialGuidanceCopy(session.language);
  const [error, setError] = useState('');
  const { stop, advance } = useTutorialFocus(session);
  const recovery = record && tutorialRecovery(session.editor, record);
  const status =
    error ||
    (session.availability !== 'ready'
      ? copy[session.availability]
      : recovery
        ? guidance[recovery]
        : record?.index === 11 && session.editor.running
          ? guidance.pauseBeforeLeaving
          : record?.achieved
            ? guidance.savedAction
            : '');
  return (
    <>
      {session.active && record && (
        <TutorialGuide
          record={record}
          copy={copy}
          saved={session.saved}
          status={status}
          canLeave={session.canLeave}
          onNext={() => {
            setError('');
            advance();
          }}
          onSkip={() => {
            setError('');
            advance(true);
          }}
          onStop={stop}
          onShow={() => showTutorialTarget(session.editor, record)}
          onReturn={() => {
            try {
              if (record.returnTo) leaveTutorial(session.editor, record.returnTo);
            } catch {
              setError(copy.returnError);
            }
          }}
        />
      )}
      <TutorialWelcome
        session={session}
        copy={copy}
        request={request}
        onStart={(current) => launchTutorial(session.editor, session.language, record, current)}
        onWorkshop={(example, current) => openStarterWorkshop(session.editor, example, current)}
        onResume={() => {
          if (!record) return;
          if (record.room === session.editor.room) session.setActive(true);
          else resumeTutorial(session.editor, record);
        }}
      />
    </>
  );
}
