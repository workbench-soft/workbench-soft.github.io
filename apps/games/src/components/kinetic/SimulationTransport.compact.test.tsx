// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compactLibrary } from '../../kinetic/library-presentation.ts';
import { transportModel, type TransportAction } from '../../kinetic/transport-model.ts';
import type { MachinePhase } from '../../shared/machine-phase.ts';
import { SimulationTransport } from './SimulationTransport.tsx';

const run = {
  reason: '',
  stepReason: '',
  speedReason: '',
  step: true,
  speed: true,
  value: 1 as const,
  tick: 0,
  elapsedMs: 0,
  pending: false,
  message: undefined,
};
const onAction = vi.fn<(action: TransportAction) => void>();
const noop = () => {};

function show(phase: MachinePhase, canControl = true) {
  render(
    <SimulationTransport
      model={transportModel(true, phase, canControl)}
      run={run}
      onAction={onAction}
      onStep={noop}
      onSpeed={noop}
      onTiming={noop}
    />,
    document.body,
  );
  return document.querySelector<HTMLButtonElement>('#play, #pause')!;
}

afterEach(() => {
  render(null, document.body);
  compactLibrary.value = false;
  onAction.mockClear();
});

describe('Compact simulation transport', () => {
  it('keeps one focused button and changes its action as the acknowledged phase changes', async () => {
    compactLibrary.value = true;
    const button = show('edit');
    expect(document.querySelectorAll('#play, #pause')).toHaveLength(1);
    expect(button.id).toBe('play');
    button.focus();
    button.click();
    expect(onAction).toHaveBeenLastCalledWith('play');
    expect(show('running')).toBe(button);
    expect(button.id).toBe('pause');
    expect(document.activeElement).toBe(button);
    button.click();
    expect(onAction).toHaveBeenLastCalledWith('pause');
    expect(show('paused')).toBe(button);
    expect(button.id).toBe('play');
    expect(onAction).toHaveBeenCalledTimes(2);
    await expect(document.body).toBeAccessible();
  });

  it('keeps the appropriate action unavailable for a viewer', () => {
    compactLibrary.value = true;
    const button = show('running', false);
    expect(button.id).toBe('pause');
    expect(button.disabled).toBe(true);
    button.click();
    expect(onAction).not.toHaveBeenCalled();
  });
});
