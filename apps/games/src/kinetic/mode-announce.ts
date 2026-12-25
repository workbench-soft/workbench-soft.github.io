import type { ModeText } from './mode-copy.ts';
import type { ModeView } from './mode-client.ts';
import { modeHeading } from './mode-view-model.ts';

const myTurn = (view?: ModeView) => !!view?.you && view.state.turn?.active === view.you;

/** What a player with a closed inspector must hear: a new mode or phase, and the start of their own turn. */
export function modeAnnouncement(before: ModeView | undefined, view: ModeView, text: ModeText): string | undefined {
  const { state } = view;
  const heading = modeHeading(state, text);
  const changed = heading !== (before ? modeHeading(before.state, text) : text.free);
  const turn = state.phase === 'playing' && myTurn(view) && (changed || !myTurn(before));
  return [changed && heading, turn && text.yourTurn].filter(Boolean).join(' · ') || undefined;
}
