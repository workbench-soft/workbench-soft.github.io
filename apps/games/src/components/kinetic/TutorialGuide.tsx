import type { TutorialCopy } from '../../kinetic/tutorial-copy.ts';
import type { TutorialRecord } from '../../kinetic/tutorial-types.ts';
import { TUTORIAL_STEPS } from '../../kinetic/tutorial-steps.ts';
import { tutorialGuidanceCopy } from '../../kinetic/tutorial-guidance-copy.ts';

type Props = {
  record: TutorialRecord;
  copy: TutorialCopy;
  saved: boolean;
  status: string;
  canLeave: boolean;
  onNext: () => void;
  onSkip: () => void;
  onStop: () => void;
  onShow: () => void;
  onReturn: () => void;
};

export function TutorialGuide({ record, copy, saved, status, canLeave, ...actions }: Props) {
  const step = TUTORIAL_STEPS[record.index];
  const done = record.outcomes.filter((outcome) => outcome === 'done').length;
  const skipped = record.outcomes.length - done;
  const guidance = tutorialGuidanceCopy(record.language);
  return (
    <aside
      id="tutorial-guide"
      class="tutorial-guide"
      data-step={step ?? 'complete'}
      lang={record.language}
      aria-labelledby="tutorial-step-title"
    >
      <div class="tutorial-lesson">
        <div class="tutorial-step-heading">
          <span class="tutorial-count">
            {Math.min(record.index + 1, TUTORIAL_STEPS.length)} / {TUTORIAL_STEPS.length}
          </span>
          <h2 id="tutorial-step-title" tabIndex={-1} aria-live="polite">
            {step ? copy.steps[step].title : copy.allDone}
          </h2>
          {record.achieved && <span class="tutorial-achieved">✓ {copy.completed}</span>}
        </div>
        <p>{step ? copy.steps[step].body : `${done} ${copy.completed} · ${skipped} ${copy.skipped}`}</p>
        {step && (
          <details class="tutorial-tip">
            <summary>{record.language === 'ru' ? 'Подсказка для клавиатуры' : 'Keyboard tip'}</summary>
            <p>{copy.steps[step].tip}</p>
          </details>
        )}
        <output class="tutorial-status" aria-live="polite">
          {status || (saved ? copy.saved : copy.sessionOnly)}
        </output>
      </div>
      <div class="tutorial-guide-actions">
        {step && (
          <button id="tutorial-show" type="button" onClick={actions.onShow}>
            {copy.show}
          </button>
        )}
        {step && (
          <button id="tutorial-next" type="button" class="primary" disabled={!record.achieved} onClick={actions.onNext}>
            {record.index === TUTORIAL_STEPS.length - 1 ? copy.done : copy.next}
          </button>
        )}
        {step && (
          <button id="tutorial-skip" type="button" onClick={actions.onSkip}>
            {copy.skip}
          </button>
        )}
        {record.returnTo && (
          <button
            id="tutorial-return"
            type="button"
            disabled={!canLeave}
            title={!canLeave ? guidance.pauseBeforeLeaving : undefined}
            onClick={actions.onReturn}
          >
            {copy.back}
          </button>
        )}
        <button id="tutorial-stop" type="button" onClick={actions.onStop}>
          {copy.stop}
        </button>
      </div>
    </aside>
  );
}
