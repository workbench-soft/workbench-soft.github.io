import { feedbackCopy } from './feedback-copy.ts';
export type FeedbackState = { status: string; people: string; notice: string };
export type FeedbackKey = keyof FeedbackState;

const text = feedbackCopy();
export const initialFeedback: FeedbackState = { status: text.connecting, people: text.nobody, notice: text.notice };

export const connectedFeedback = (value: string) => value === 'Connected' || value === feedbackCopy().connected;

export function changeFeedback(state: FeedbackState, id: FeedbackKey, value: string): FeedbackState {
  if (state[id] === value) return state;
  const next = { ...state, [id]: value };
  if (id === 'status' && !connectedFeedback(value)) next.people = feedbackCopy().nobody;
  return next;
}
