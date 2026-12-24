import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi, type Mock } from 'vitest';
import { createPropertyActions, propertyActionIds } from '../engine/property-actions-port.js';
import type { PropertyActionId } from './property-actions-types';

type Commands = Record<PropertyActionId, Mock<() => void>>;

describe('Paint property actions', () => {
  it('updates only the affected button and keeps native command fallback', () => {
    const buttons = new Map(
      propertyActionIds.map((id) => [
        id as string,
        {
          textContent: id,
          disabled: false,
          hidden: false,
          title: '',
          onclick: vi.fn(),
          getAttribute: () => null,
          setAttribute: vi.fn(),
        },
      ]),
    );
    const target = Object.assign(new EventTarget(), { getElementById: (id: string) => buttons.get(id)! });
    const commands = Object.fromEntries(propertyActionIds.map((id) => [id, vi.fn()])) as unknown as Commands;
    const previous = buttons.get('addGuide')!.onclick;
    const binding = createPropertyActions(target);
    binding.update('sample', { label: 'Set source', pressed: false });
    binding.update('liftCut', { disabled: true });
    binding.publish(commands);
    const receive = vi.fn();
    awaitPaintPort(target, 'property-actions', receive);
    const port = receive.mock.calls[0][0];
    const before = port.getState();
    expect(before.addGuide.label).toBe('Add guide');
    expect(before.sample).toMatchObject({ label: 'Set source', pressed: false, hidden: true });
    expect(before.liftCut.disabled).toBe(true);
    expect(buttons.get('addGuide')?.textContent).toBe('Add guide');
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    binding.update('liftCopy', { disabled: true });
    binding.update('liftCopy', { disabled: true });
    expect(buttons.get('liftCopy')?.disabled).toBe(true);
    expect(port.getState().liftCut).toBe(before.liftCut);
    expect(listener).toHaveBeenCalledOnce();
    port.commands.addGuide();
    expect(commands.addGuide).toHaveBeenCalledOnce();
    buttons.get('addGuide')?.onclick();
    expect(commands.addGuide).toHaveBeenCalledTimes(2);
    expect(previous).not.toHaveBeenCalled();
    stop();
    port.claimReact();
    expect(buttons.get('addGuide')?.onclick).toBeNull();
    const lookup = vi.spyOn(target, 'getElementById');
    binding.update('liftCopy', { disabled: false });
    expect(port.getState().liftCopy.disabled).toBe(false);
    expect(lookup).not.toHaveBeenCalled();
  });
});
