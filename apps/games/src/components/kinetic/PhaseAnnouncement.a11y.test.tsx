// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
const models = { edit: transportModel(true, 'edit', false), paused: transportModel(true, 'paused', false) };
const show = (phase: 'edit' | 'paused', pending: boolean) =>
  render(
    <SimulationTransport
      model={models[phase]}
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

describe('Phase announcement', () => {
  beforeEach(() => {
    show('edit', false);
  });

  it('says the first phase', () => {
    expect(spoken()).toBe('EDIT');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Phase announcement while an action is being saved', () => {
  beforeEach(() => {
    show('edit', false);
    show('edit', true);
  });

  it('stays quiet', () => {
    const mode = document.getElementById('mode');
    expect(mode?.textContent).toBe('SAVING…');
    expect(mode?.getAttribute('aria-live')).toBe('off');
    expect(spoken()).toBe('EDIT');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Phase announcement after the action is saved', () => {
  beforeEach(() => {
    show('edit', false);
    show('edit', true);
    show('paused', false);
  });

  it('says the new phase', () => {
    expect(spoken()).toBe('PAUSED');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
