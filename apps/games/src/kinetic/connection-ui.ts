import { h, render } from 'preact';
import { ConnectAction, DisconnectAction, ConnectionMetrics } from '../components/kinetic/ConnectionControls.tsx';
import { connectionModel } from './connection-model.ts';
import type { EditorState } from './state.ts';
import { connectPart } from './connection-actions.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateConnectionControls(s: EditorState) {
  const model = connectionModel(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  render(
    h(ConnectAction, {
      model,
      onAction: (port) => {
        if (connectionModel(s).canConnect) connectPart(s, s.selected, port);
      },
    }),
    el('connect-action'),
  );
  render(
    h(DisconnectAction, {
      model,
      onAction: () => {
        if (connectionModel(s).canDisconnect) s.send({ t: 'disconnect', id: s.selected });
      },
    }),
    el('disconnect-action'),
  );
  render(h(ConnectionMetrics, { model }), el('connection-metrics'));
  rendered.set(s, key);
}
