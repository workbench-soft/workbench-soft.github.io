import { expect, it } from 'vitest';
import {
  tutorialAvailability,
  tutorialCanLeave,
  tutorialCommitted,
  tutorialObservation,
} from './tutorial-observation.ts';
import { tutorialEditor } from './tutorial-session-fixture.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import type { SaveStatus } from './save-status.ts';

const blocked: SaveStatus[] = [
  'loading',
  'offline',
  'saving',
  'waiting',
  'conflict',
  'rejected',
  'error',
  'legacy',
  'unsupported',
  'local-saving',
  'local-conflict',
  'local-conflict-saved',
  'local-error',
  'local-unavailable',
  'local-run-error',
];

it.each(blocked)('does not leave or award tutorial credit during %s', (status) => {
  const editor = tutorialEditor();
  rememberSaveStatus(editor, status);
  expect(tutorialCanLeave(editor)).toBe(false);
  expect(tutorialCommitted(editor)).toBe(false);
  expect(tutorialAvailability(editor)).toBe('pending');
});

it('allows a viewer to leave safely without treating view-only state as editable progress', () => {
  const editor = tutorialEditor();
  rememberSaveStatus(editor, 'viewer');
  expect(tutorialCanLeave(editor)).toBe(true);
  expect(tutorialCommitted(editor)).toBe(false);
});

it('guards live runs, active pointers and offline state independently of saved blueprint status', () => {
  const editor = tutorialEditor();
  expect(tutorialCanLeave(editor)).toBe(true);
  editor.phase = 'running';
  expect(tutorialCanLeave(editor)).toBe(false);
  editor.phase = 'paused';
  editor.activePointer = 7;
  expect(tutorialCanLeave(editor)).toBe(false);
  editor.activePointer = null;
  editor.connected = false;
  expect(tutorialCanLeave(editor)).toBe(false);
  expect(tutorialAvailability(editor)).toBe('offline');
  editor.connected = true;
  editor.level = -3;
  expect(tutorialAvailability(editor)).toBe('wrongLevel');
});

it('exposes authoritative design and signals without substituting interpolated visual state', () => {
  const editor = tutorialEditor();
  const observation = tutorialObservation(editor, editor.room);
  expect(observation.design).toBe(editor.design);
  expect(observation.signals).toBe(editor.signals);
  expect(observation.invitationRoom).toBe(editor.room);
  expect(observation.committed).toBe(true);
  expect('current' in observation).toBe(false);
});
