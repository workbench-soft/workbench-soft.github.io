import { h, render } from 'preact';
import { SignalStatus } from '../components/kinetic/SignalStatus.tsx';
import { signalStatus } from './signal-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string | null>();

export function updateSignalStatus(s: EditorState) {
  const value = signalStatus(s);
  if (rendered.has(s) && rendered.get(s) === value) return;
  render(h(SignalStatus, { value }), el('signal-panel'));
  rendered.set(s, value);
}
