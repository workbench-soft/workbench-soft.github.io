import { feedbackCopy } from './feedback-copy.ts';
export type FeedbackState = { status: string; people: string; notice: string };
export type FeedbackKey = keyof FeedbackState;

const text = feedbackCopy();
export const initialFeedback: FeedbackState = { status: text.connecting, people: text.nobody, notice: text.notice };

export function changeFeedback(state: FeedbackState, id: FeedbackKey, value: string): FeedbackState {
  if (state[id] === value) return state;
  const next = { ...state, [id]: value };
  // room-state still sends the English status until it moves to feedbackCopy().connected.
  if (id === 'status' && value !== 'Connected' && value !== feedbackCopy().connected)
    next.people = feedbackCopy().nobody;
  return next;
}
