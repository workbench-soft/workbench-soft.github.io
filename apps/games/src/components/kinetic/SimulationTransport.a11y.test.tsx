// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runControlModel } from '../../kinetic/run-control-model.ts';
import { controlView, runActor } from '../../kinetic/run-outbox-test-support.ts';
import { transportModel } from '../../kinetic/transport-model.ts';
import type { EditorState } from '../../kinetic/state.ts';
import { SimulationTransport } from './SimulationTransport.tsx';

afterEach(() => render(null, document.body));

describe('Read-only simulation transport recovery', () => {
  it('renders the first paused snapshot with disabled controls even before outbox initialization', async () => {
    const state = {
      connected: true,
      phase: 'paused',
      member: { role: 'viewer', participantId: runActor },
    } as EditorState;
    const run = runControlModel(
      state,
      { view: controlView(), capabilities: ['step', 'speed'], status: 'loading' },
      'viewer',
    );
    const model = { ...transportModel(true, 'paused', false), blockedReason: run.reason };
    const onAction = vi.fn<() => void>();
    render(
      <SimulationTransport
        model={model}
        run={run}
        onAction={onAction}
        onStep={onAction}
        onSpeed={onAction}
        onTiming={vi.fn<() => void>()}
      />,
      document.body,
    );
    const mode = document.getElementById('mode');
    expect(mode?.textContent).toBe('PAUSED');
    expect(mode?.getAttribute('aria-label')).toBe('PAUSED. An editor role is required to control the simulation.');
    for (const id of ['play', 'pause', 'step', 'reset', 'run-speed']) {
      const control = document.querySelector<HTMLButtonElement | HTMLSelectElement>('#' + id)!;
      expect(control.disabled).toBe(true);
      control.click();
    }
    expect(onAction).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
  });
});
