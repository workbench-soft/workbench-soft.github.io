import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { LateModePanel } from '../components/kinetic/LateModePanel.tsx';
import { modeView, onModeView, sendMode } from './mode-client.ts';
import { updateFeedback } from './feedback-ui.ts';
import { runTextCopy } from './run-text-copy.ts';
import { updateTransport } from './transport-ui.ts';
import { modeCopy } from './mode-copy.ts';

// Renders the room game mode panel beside room access whenever the server
// publishes a new mode state or the connection changes.
export function updateModePanel(s: EditorState) {
  updateTransport(s);
  const view = s.connected ? modeView(s) : undefined;
  const connected = new Set(view?.state.players.filter((p) => p.awayAt === undefined).map((p) => p.participantId));
  const panel = el('room-mode-panel');
  const focused = panel.contains(document.activeElement);
  render(
    h(LateModePanel, {
      view,
      text: modeCopy(),
      canPlay: !!s.member && s.member.role !== 'viewer',
      connected,
      onCommand: (cmd) => {
        if (!sendMode(s, cmd)) return updateFeedback('notice', runTextCopy().reconnect);
        // A new round starts with the choice of its mission; a rematch keeps the last one.
        if (cmd.t === 'mode-round' && !cmd.rematch) document.getElementById('campaign-open')?.click();
      },
    }),
    panel,
  );
  // Start, Pass and End remove their own button; the keyboard stays in the panel.
  if (focused && !panel.contains(document.activeElement)) panel.querySelector('summary')?.focus();
}

onModeView(updateModePanel);
