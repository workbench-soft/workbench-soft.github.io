import { describe, expect, it, vi } from 'vitest';
import { bindPropertyActions, propertyActionIds } from '../../../public/paint/modules/property-actions-port.js';

describe('Paint property actions', () => {
  it('updates only the affected button and keeps native command fallback', () => {
    const buttons = new Map(
      propertyActionIds.map((id) => [
        id,
        {
          textContent: id,
          disabled: false,
          hidden: false,
          onclick: vi.fn(),
          getAttribute: () => null,
          hasAttribute: () => false,
          setAttribute: vi.fn(),
        },
      ]),
    );
    const target = Object.assign(new EventTarget(), { getElementById: (id: string) => buttons.get(id)! });
    const commands = Object.fromEntries(propertyActionIds.map((id) => [id, vi.fn()]));
    const previous = buttons.get('addGuide')!.onclick;
    const binding = bindPropertyActions(target, commands);
    const receive = vi.fn();
    target.dispatchEvent(new CustomEvent('paint:request-property-actions', { detail: receive }));
    const port = receive.mock.calls[0][0];
    const before = port.getState();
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
  });
});
