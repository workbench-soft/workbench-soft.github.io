// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runControlModel } from '../../kinetic/run-control-model.ts';
import { controlView, runActor } from '../../kinetic/run-outbox-test-support.ts';
import { transportModel } from '../../kinetic/transport-model.ts';
import type { EditorState } from '../../kinetic/state.ts';
import { SimulationTransport } from './SimulationTransport.tsx';

const state = { connected: true, phase: 'paused', member: { role: 'viewer', participantId: runActor } } as EditorState;
const run = runControlModel(
  state,
  { view: controlView(), capabilities: ['step', 'speed'], status: 'loading' },
  'viewer',
);
const model = { ...transportModel(true, 'paused', false), blockedReason: run.reason };
const onAction = vi.fn<() => void>();
const onTiming = vi.fn<() => void>();

afterEach(() => render(null, document.body));

describe('Read-only simulation transport recovery', () => {
  beforeEach(() => {
    render(
      <SimulationTransport
        model={model}
        run={run}
        onAction={onAction}
        onStep={onAction}
        onSpeed={onAction}
        onTiming={onTiming}
      />,
      document.body,
    );
  });

  it('renders the first paused snapshot with disabled controls even before outbox initialization', () => {
    const mode = document.getElementById('mode');
    expect(mode?.textContent).toBe('PAUSED');
    expect(mode?.getAttribute('aria-label')).toBe('PAUSED. An editor role is required to control the simulation.');
    expect(
      document.querySelectorAll(
        '#play:disabled, #pause:disabled, #step:disabled, #reset:disabled, #run-speed:disabled',
      ),
    ).toHaveLength(5);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Read-only simulation transport activation', () => {
  beforeEach(() => {
    onAction.mockClear();
    render(
      <SimulationTransport
        model={model}
        run={run}
        onAction={onAction}
        onStep={onAction}
        onSpeed={onAction}
        onTiming={onTiming}
      />,
      document.body,
    );
    document.querySelector<HTMLButtonElement>('#play')!.click();
    document.querySelector<HTMLButtonElement>('#pause')!.click();
    document.querySelector<HTMLButtonElement>('#step')!.click();
    document.querySelector<HTMLButtonElement>('#reset')!.click();
    document.querySelector<HTMLSelectElement>('#run-speed')!.click();
  });

  it('ignores activation of the disabled controls', () => {
    expect(onAction).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
