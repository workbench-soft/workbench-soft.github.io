import { h, render } from 'preact';
import { MissionResetButton } from '../components/kinetic/MissionResetButton.tsx';
import type { EditorState } from './state.ts';
import { readSaveStatus } from './save-status-state.ts';
import { runBlocked } from './run-control-state.ts';

function available(s: EditorState) {
  return !!s.localSend && s.level !== -1;
}

function ready(s: EditorState) {
  return available(s) && s.connected && readSaveStatus(s) === 'local-saved' && !runBlocked(s);
}

const rendered = new WeakMap<EditorState, string>();
export function updateMissionReset(s: EditorState) {
  const mount = document.getElementById('mission-reset-panel');
  if (!mount) return;
  const visible = available(s);
  const enabled = ready(s);
  const key = String(visible) + String(enabled);
  if (rendered.get(s) === key) return;
  render(
    visible
      ? h(MissionResetButton, {
          enabled,
          onReset: () => {
            if (ready(s)) s.send({ t: 'reset-mission' });
          },
        })
      : null,
    mount,
  );
  rendered.set(s, key);
}
