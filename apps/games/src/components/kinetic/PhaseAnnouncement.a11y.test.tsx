// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it } from 'vitest';
import { runControlModel } from '../../kinetic/run-control-model.ts';
import { controlView, runActor } from '../../kinetic/run-outbox-test-support.ts';
import type { EditorState } from '../../kinetic/state.ts';
import { transportModel } from '../../kinetic/transport-model.ts';
import { SimulationTransport } from './SimulationTransport.tsx';

const state = { connected: true, phase: 'paused', member: { role: 'editor', participantId: runActor } } as EditorState;
const run = runControlModel(
  state,
  { view: controlView(), capabilities: ['step', 'speed'], status: 'loading' },
  'local-saved',
);
const nothing = () => {};
const show = (phase: 'edit' | 'paused', pending: boolean) =>
  render(
    <SimulationTransport
      model={transportModel(true, phase, false)}
      run={{ ...run, pending }}
      onAction={nothing}
      onStep={nothing}
      onSpeed={nothing}
      onTiming={nothing}
    />,
    document.body,
  );
const spoken = () => document.getElementById('phase-announcement')?.textContent;

afterEach(() => render(null, document.body));

it('says a new phase once and stays quiet while an action is being saved', () => {
  show('edit', false);
  expect(spoken()).toBe('EDIT');
  show('edit', true);
  expect(document.getElementById('mode')?.textContent).toBe('SAVING…');
  expect(document.getElementById('mode')?.getAttribute('aria-live')).toBe('off');
  expect(spoken()).toBe('EDIT');
  show('paused', false);
  expect(spoken()).toBe('PAUSED');
});
