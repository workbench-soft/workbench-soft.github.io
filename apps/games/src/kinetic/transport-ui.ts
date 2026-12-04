import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { h, render } from 'preact';
import { SimulationTransport } from '../components/kinetic/SimulationTransport.tsx';
import { transportModel, type TransportAction } from './transport-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { cancelPointers } from './pointer-edit.ts';
import { setTool } from './inspector.ts';

const rendered = new WeakMap<EditorState, string>();

function modelFor(s: EditorState) {
  const issue = s.running ? undefined : mechanicalRunIssue(s.design, s.level);
  return transportModel(s.connected, s.phase, s.member?.role !== 'viewer', issue);
}

export function simulationAction(s: EditorState, action: TransportAction) {
  if (!modelFor(s)[action]) return;
  if (action === 'play') {
    cancelPointers(s, 'Move cancelled before changing simulation mode.');
    setTool(s, 'select');
  }
  s.send({ t: action });
}

export function updateTransport(s: EditorState) {
  const model = modelFor(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  render(h(SimulationTransport, { model, onAction: (action) => simulationAction(s, action) }), el('transport-panel'));
  rendered.set(s, key);
}
