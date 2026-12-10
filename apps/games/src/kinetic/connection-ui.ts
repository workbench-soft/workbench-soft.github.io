import { h, render } from 'preact';
import { ConnectAction, DisconnectAction, ConnectionMetrics } from '../components/kinetic/ConnectionControls.tsx';
import { connectionModel } from './connection-model.ts';
import type { EditorState } from './state.ts';
import { connectPart } from './connection-actions.ts';
import { el } from './dom.ts';
import { readSaveStatus } from './save-status-state.ts';
import { portHandlers } from './port-authoring-ui.ts';
import { updateQuickConnection } from './quick-connection-ui.ts';
import { canvasConnectionModel } from './canvas-connection-model.ts';
import { openCanvasConnection } from './canvas-connection-ui.ts';
import { updatePartSuggestions } from './part-suggestion-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateConnectionControls(s: EditorState) {
  updateQuickConnection(s);
  updatePartSuggestions(s);
  const model = connectionModel(s, readSaveStatus(s));
  const canvas = canvasConnectionModel(s, readSaveStatus(s));
  const key = JSON.stringify([model, canvas]);
  if (rendered.get(s) === key) return;
  render(
    h(ConnectAction, {
      model,
      canvas,
      onCanvas: () => openCanvasConnection(s, canvas),
      ...portHandlers(s),
      onAction: (port) => {
        const current = connectionModel(s, readSaveStatus(s));
        if (port ? current.namedPorts.includes(port) : current.canConnect) connectPart(s, s.selected, port);
      },
    }),
    el('connect-action'),
  );
  render(
    h(DisconnectAction, {
      model,
      onAction: () => {
        if (connectionModel(s, readSaveStatus(s)).canDisconnect) s.send({ t: 'disconnect', id: s.selected });
      },
    }),
    el('disconnect-action'),
  );
  render(h(ConnectionMetrics, { model }), el('connection-metrics'));
  rendered.set(s, key);
}
