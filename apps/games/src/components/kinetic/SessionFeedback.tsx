import { connectedFeedback, type FeedbackState } from '../../kinetic/feedback-model.ts';
import { sessionPanelCopy } from './session-panel-copy.ts';

export function SessionFeedback({ status, people }: Pick<FeedbackState, 'status' | 'people'>) {
  return (
    <>
      <output id="status" data-connected={connectedFeedback(status)}>
        {status}
      </output>
      <span id="people">{people}</span>
    </>
  );
}

export function WorkbenchNotice({ notice }: Pick<FeedbackState, 'notice'>) {
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focus enables native keyboard scrolling of bounded notices.
    <output id="notice" tabIndex={0} aria-label={sessionPanelCopy().notice}>
      {notice}
    </output>
  );
}
