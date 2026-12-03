import { h, render } from 'preact';
import { SaveStatus } from '../components/kinetic/SaveStatus.tsx';
import type { SaveStatus as Status } from './save-status.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, Status>();

export function showSaveStatus(s: EditorState, status: Status) {
  if (rendered.get(s) === status) return;
  render(h(SaveStatus, { status }), el('save-status-panel'));
  rendered.set(s, status);
}
