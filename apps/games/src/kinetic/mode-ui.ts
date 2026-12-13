import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { ModePanel } from '../components/kinetic/ModePanel.tsx';
import { modeView, onModeView, sendMode } from './mode-client.ts';
import { modeCopy } from './mode-copy.ts';

// Renders the room game mode panel beside room access whenever the server
// publishes a new mode state or the connection changes.
export function updateModePanel(s: EditorState) {
  const view = s.connected ? modeView(s) : undefined;
  const connected = new Set(view?.state.players.filter((p) => p.awayAt === undefined).map((p) => p.participantId));
  render(
    h(ModePanel, {
      view,
      text: modeCopy(),
      canPlay: !!s.member && s.member.role !== 'viewer',
      connected,
      onCommand: (cmd) => sendMode(s, cmd),
    }),
    el('room-mode-panel'),
  );
}

onModeView(updateModePanel);
