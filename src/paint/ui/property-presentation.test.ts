import { awaitPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { describe, expect, it, vi } from 'vitest';
import {
  createPropertyPresentation,
  toolOptionVisibility,
} from '../../../public/paint/modules/property-presentation.js';

describe('Paint property presentation', () => {
  it('preserves tool visibility rules and separates selection from drawing', () => {
    expect(toolOptionVisibility('brush', false)).toMatchObject({
      colorOption: false,
      sizeOption: false,
      opacityOption: false,
      brushFeatherOption: false,
      featherOption: true,
    });
    expect(toolOptionVisibility('clone', false)).toMatchObject({ colorOption: true, featherOption: false });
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
    const receive = vi.fn();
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
