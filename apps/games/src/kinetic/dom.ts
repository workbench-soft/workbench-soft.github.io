import { isFeedbackKey } from './feedback-model.ts';
import { updateFeedback } from './feedback-ui.ts';

export const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const text = (id: string, value: string) => {
  if (isFeedbackKey(id)) {
    updateFeedback(id, value);
    return;
  }
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
};
