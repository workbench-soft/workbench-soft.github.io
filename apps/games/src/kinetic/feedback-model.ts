export type FeedbackState = { status: string; people: string; notice: string };
export type FeedbackKey = keyof FeedbackState;

export const initialFeedback: FeedbackState = {
  status: 'Connecting…',
  people: '— online',
  notice: 'Build something extraordinary, together.',
};

export function isFeedbackKey(id: string): id is FeedbackKey {
  return Object.hasOwn(initialFeedback, id);
}

export function changeFeedback(state: FeedbackState, id: FeedbackKey, value: string): FeedbackState {
  if (state[id] === value) return state;
  const next = { ...state, [id]: value };
  if (id === 'status' && value !== 'Connected') next.people = '— online';
  return next;
}
