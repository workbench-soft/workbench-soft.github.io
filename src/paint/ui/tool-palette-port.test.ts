import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { publishToolPalette } from '../engine/tool-palette-port.js';
import { toolGroups, toolShortcut } from './tool-palette-items';
import { toolNames } from '../../../public/paint/modules/tool-presentation.js';

describe('Paint tool palette', () => {
  it('has a unique entry for every existing tool and its shortcut', () => {
    const ids = toolGroups.flatMap((group) => group.items.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id !== 'upscale').sort()).toEqual(Object.keys(toolNames).sort());
    expect(toolShortcut('brush')).toBe('B');
    expect(toolShortcut('inpaint')).toBe('I');
    expect(toolShortcut('smudge')).toBe('S');
    expect(toolShortcut('spotHealing')).toBe('J');
    expect(toolShortcut('healing')).toBe('Y');
    expect(toolShortcut('rect')).toBeUndefined();
  });

  it('publishes only selection or sampling transitions', () => {
    const target = new EventTarget();
    const commands = { activate: vi.fn(), upscale: vi.fn() };
    const releaseNative = vi.fn();
    const published = publishToolPalette(target, commands, 'brush', releaseNative);
    const receive = vi.fn();
    awaitPaintPort(target, 'tool-palette', receive);
    const port = receive.mock.calls[0][0];
    expect(published.isReactOwned()).toBe(false);
    port.claimReact();
    port.claimReact();
    expect(published.isReactOwned()).toBe(true);
    expect(releaseNative).toHaveBeenCalledOnce();
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    for (let i = 0; i < 100; i++) published.update('brush', false);
    expect(listener).not.toHaveBeenCalled();
    published.update('clone', false);
    published.update('clone', true);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(port.getState()).toEqual({ active: 'clone', sampling: true });
    port.commands.activate('brush', true);
    expect(commands.activate).toHaveBeenCalledWith('brush', true);
    stop();
    published.update('brush', false);
    expect(listener).toHaveBeenCalledTimes(2);
    published.destroy();
  });
});
