import type { FeedbackState } from '../../kinetic/feedback-model.ts';

export function SessionFeedback({ status, people }: Pick<FeedbackState, 'status' | 'people'>) {
  return (
    <>
      <output id="status">{status}</output>
      <span id="people">{people}</span>
    </>
  );
}

export function WorkbenchNotice({ notice }: Pick<FeedbackState, 'notice'>) {
  return <output id="notice">{notice}</output>;
}
