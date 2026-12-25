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
  const panel = el('room-mode-panel');
  const focused = panel.contains(document.activeElement);
  render(
    h(ModePanel, {
      view,
      text: modeCopy(),
      canPlay: !!s.member && s.member.role !== 'viewer',
      connected,
      onCommand: (cmd) => sendMode(s, cmd),
    }),
    panel,
  );
  // Start, Pass and End remove their own button; the keyboard stays in the panel.
  if (focused && !panel.contains(document.activeElement)) panel.querySelector('summary')?.focus();
}

onModeView(updateModePanel);
