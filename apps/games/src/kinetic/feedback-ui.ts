import { h, render } from 'preact';
import { SessionFeedback, WorkbenchNotice } from '../components/kinetic/SessionFeedback.tsx';
import { changeFeedback, initialFeedback, type FeedbackKey } from './feedback-model.ts';

let state = initialFeedback;
let sessionMount: HTMLElement | null = null;
let noticeMount: HTMLElement | null = null;

function updateSession() {
  if (sessionMount) render(h(SessionFeedback, { status: state.status, people: state.people }), sessionMount);
}

function updateNotice() {
  if (noticeMount) render(h(WorkbenchNotice, { notice: state.notice }), noticeMount);
}

export function mountFeedback() {
  sessionMount = document.getElementById('session-feedback');
  noticeMount = document.getElementById('notice-panel');
  updateSession();
  updateNotice();
}

export function updateFeedback(id: FeedbackKey, value: string) {
  const next = changeFeedback(state, id, value);
  if (next === state) return;
  const previous = state;
  state = next;
  if (previous.notice !== next.notice) updateNotice();
  if (previous.status !== next.status || previous.people !== next.people) updateSession();
}

/** Puts the welcome notice back while `value` is still the notice on screen. */
export function clearNotice(value: string) {
  if (state.notice === value) updateFeedback('notice', initialFeedback.notice);
}
