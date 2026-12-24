// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compactLibrary } from '../../kinetic/library-presentation.ts';
import { transportModel, type TransportAction } from '../../kinetic/transport-model.ts';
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

const edit = transportModel(true, 'edit', true);
const running = transportModel(true, 'running', true);
const paused = transportModel(true, 'paused', true);
const viewer = transportModel(true, 'running', false);
type Model = ReturnType<typeof transportModel>;
const transport = (model: Model) => (
  <SimulationTransport model={model} run={run} onAction={onAction} onStep={noop} onSpeed={noop} onTiming={noop} />
);
const button = () => document.querySelector<HTMLButtonElement>('#play, #pause')!;

afterEach(() => {
  render(null, document.body);
  compactLibrary.value = false;
  onAction.mockClear();
});

describe('Compact simulation transport', () => {
  let first: HTMLButtonElement;
  let ids: string[] = [];

  beforeEach(() => {
    compactLibrary.value = true;
    render(transport(edit), document.body);
    first = button();
    first.focus();
    ids = [first.id];
    first.click();
    render(transport(running), document.body);
    ids = [...ids, button().id];
    button().click();
    render(transport(paused), document.body);
    ids = [...ids, button().id];
  });

  it('keeps one focused button and changes its action as the acknowledged phase changes', () => {
    expect(ids).toEqual(['play', 'pause', 'play']);
    expect(button()).toBe(first);
    expect(document.activeElement).toBe(first);
    expect(onAction.mock.calls).toEqual([['play'], ['pause']]);
    expect(document.querySelectorAll('#play, #pause')).toHaveLength(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Compact simulation transport for a viewer', () => {
  beforeEach(() => {
    compactLibrary.value = true;
    render(transport(viewer), document.body);
    button().click();
  });

  it('keeps the action unavailable', () => {
    expect(document.querySelector<HTMLButtonElement>('#pause')?.disabled).toBe(true);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
