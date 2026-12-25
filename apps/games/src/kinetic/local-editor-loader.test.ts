import { expect, it, vi } from 'vitest';
import { lazyContentCopy } from '../components/kinetic/lazy-content-copy.ts';
import { updateFeedback } from './feedback-ui.ts';
import { openLocalEditor } from './local-editor-loader.ts';
import { showSaveStatus } from './save-status-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./save-status-ui.ts', () => ({ showSaveStatus: vi.fn<() => void>() }));
const s = {} as EditorState;

it('starts the editor with the project it was given', async () => {
  const start = vi.fn<(state: EditorState, id?: string) => Promise<void>>(async () => {});
  await openLocalEditor(s, 'draft', async () => start);
  expect(start).toHaveBeenCalledWith(s, 'draft');
  expect(showSaveStatus).not.toHaveBeenCalled();
});

it('says so when the editor cannot load', async () => {
  await openLocalEditor(s, 'draft', () => Promise.reject(Error('offline')));
  expect(showSaveStatus).toHaveBeenCalledWith(s, 'local-unavailable');
  expect(updateFeedback).toHaveBeenCalledWith('notice', lazyContentCopy().failed);
});
