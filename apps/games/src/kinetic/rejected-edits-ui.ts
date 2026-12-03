import { h, render } from 'preact';
import { RejectedEdits } from '../components/kinetic/RejectedEdits.tsx';
import { openOutbox } from './outbox-storage.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { retryRejected } from './rejected-retry-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateRejectedEdits(s: EditorState) {
  const actor = s.member?.role !== 'viewer' ? s.member?.participantId : undefined;
  const key = actor ?? '';
  if (rendered.get(s) === key) return;
  const onLoad = async () => {
    if (!actor || s.member?.participantId !== actor) throw new Error('Room identity unavailable');
    const db = await openOutbox();
    try {
      return await db.readRejected(s.room, actor);
    } finally {
      db.close();
    }
  };
  const view = actor ? h(RejectedEdits, { onLoad, onRetry: (draft) => retryRejected(s, draft) }) : null;
  render(view, el('rejected-edits-panel'));
  rendered.set(s, key);
}
