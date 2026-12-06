import type { EditorState } from './state.ts';
import type { Incoming } from './protocol.ts';

const revisions = new WeakMap<EditorState, number | undefined>();

export function applySoundState(s: EditorState, message: Extract<Incoming, { t: 'state' }>) {
  const previous = revisions.get(s);
  revisions.set(s, message.rev);
  s.sound.sync(true, message.running);
  if (!s.connected || s.level !== message.level) return;
  if (!s.won && message.won) s.sound.victory();
  else if (
    s.phase === 'edit' &&
    (message.phase === 'edit' || message.phase === undefined) &&
    !message.running &&
    previous !== undefined &&
    message.rev !== undefined &&
    message.rev > previous
  )
    s.sound.effect('click');
}
