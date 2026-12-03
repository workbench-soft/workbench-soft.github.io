import { localRoom } from './local-route.ts';
import { h, render } from 'preact';
import { SimulationTransport } from '../components/kinetic/SimulationTransport.tsx';
import { transportModel, type TransportAction } from './transport-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { finish } from './pointer-input.ts';
import { setTool } from './inspector.ts';

const rendered = new WeakMap<EditorState, string>();

export function simulationAction(s: EditorState, action: TransportAction) {
  if (!transportModel(s.connected, s.phase, s.member?.role !== 'viewer' && !localRoom(s.room))[action]) return;
  if (action === 'play') {
    finish(s, false);
    setTool(s, 'select');
  }
  s.send({ t: action });
}

export function updateTransport(s: EditorState) {
  const model = transportModel(s.connected, s.phase, s.member?.role !== 'viewer' && !localRoom(s.room));
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  render(h(SimulationTransport, { model, onAction: (action) => simulationAction(s, action) }), el('transport-panel'));
  rendered.set(s, key);
}
