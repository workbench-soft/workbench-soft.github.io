import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import { createPropertyPresentation, toolOptionVisibility } from '../engine/property-presentation.js';
import { modifierHints } from '../engine/modifier-hints.js';
import { toolNames, toolGuide, toolStatus, canvasLabel } from '../engine/tool-presentation.js';
import type { PropertyPresentationPort } from '../engine/property-presentation-types.js';

describe('Paint property presentation', () => {
  it('keeps tool guidance, labels and platform-specific modifier hints consistent', () => {
    for (const tool of Object.keys(toolNames)) {
      expect(toolGuide(tool, false, false)).not.toBe('');
      expect(toolStatus(tool, false, false)).not.toBe('');
      expect(canvasLabel(tool)).toContain('Image editing area.');
    }
    expect(modifierHints('clone', 'Option', '⌘ / Ctrl', false)).toContainEqual(['alt', 'Option + click', 'Set anchor']);
    expect(modifierHints('rectSelect', 'Alt', 'Ctrl', true)).toContainEqual(['command', 'Ctrl', 'Draw from center']);
    expect(modifierHints('inpaint', 'Alt', 'Ctrl', false).some(([key]) => key === 'alt')).toBe(false);
  });

  it('preserves tool visibility rules and separates selection from drawing', () => {
    expect(toolOptionVisibility('brush', false)).toMatchObject({
      colorOption: false,
      sizeOption: false,
      opacityOption: false,
      brushFeatherOption: false,
      featherOption: true,
    });
    expect(toolOptionVisibility('clone', false)).toMatchObject({ colorOption: true, featherOption: false });
    expect(toolOptionVisibility('brush', false).strengthOption).toBe(true);
    for (const tool of ['smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn'])
      expect(toolOptionVisibility(tool, false)).toMatchObject({
        colorOption: true,
        opacityOption: true,
        sizeOption: false,
        featherOption: false,
        strengthOption: false,
      });
    for (const [tool, hidden] of [
      ['dodge', false],
      ['burn', false],
      ['smoothing', true],
      ['brush', true],
    ] as const)
      expect(toolOptionVisibility(tool, false).retouchToneOption).toBe(hidden);
    expect(toolOptionVisibility('healing', false).alignedOption).toBe(false);
    expect(toolOptionVisibility('clone', false).alignedOption).toBe(true);
    expect(toolOptionVisibility('inpaint', false)).toMatchObject({
      inpaintOptions: false,
      opacityOption: true,
      sizeOption: false,
    });
    expect(toolOptionVisibility('wand', false)).toMatchObject({
      toleranceOption: false,
      contiguousOption: false,
      selectionModeOption: false,
      sizeOption: true,
    });
    expect(toolOptionVisibility('rectSelect', true)).toMatchObject({ selectionModeOption: false, filledOption: true });
    expect(toolOptionVisibility('rect', false).filledOption).toBe(false);
    expect(toolOptionVisibility('smart', false).smartControls).toBe(false);
    expect(toolOptionVisibility('transform', false).moveAutoSelectOption).toBe(false);
    expect(toolOptionVisibility('text', false).textOptions).toBe(false);
  });

  it('publishes stable snapshots only on changes and hands rendering to the subscriber', () => {
    const native = vi.fn();
    const view = createPropertyPresentation(native);
    view.setTool('brush', false, false, 'Alt', 'Ctrl', false, null);
    expect(native).toHaveBeenCalledOnce();
    const initial = view.getSnapshot();
    view.setTool('brush', false, false, 'Alt', 'Ctrl', false, null);
    expect(view.getSnapshot()).toBe(initial);
    const target = new EventTarget();
    view.publish(target);
    const receive = vi.fn<(port: PropertyPresentationPort) => void>();
    awaitPaintPort(target, 'property-presentation', receive);
    const port = receive.mock.calls[0][0];
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    view.setTool('clone', false, false, 'Alt', 'Ctrl', true, null);
    expect(port.getSnapshot()).toMatchObject({
      tool: 'clone',
      cloneMessage: 'Sampling mode · click the source on the image',
    });
    const hints = port.getSnapshot().hints;
    view.setModifiers({ shift: true, alt: false, command: false, space: false });
    expect(port.getSnapshot().hints).toBe(hints);
    view.setLiftFill(true);
    view.setSmartProgress('Object selected.');
    view.setSmartProgress('Object selected.');
    expect(listener).toHaveBeenCalledTimes(4);
    expect(native).toHaveBeenCalledOnce();
    expect(port.getSnapshot().hidden.liftColorOption).toBe(false);
    stop();
  });
});
