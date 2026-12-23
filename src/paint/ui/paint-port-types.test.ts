import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { registerPaintPort, requestPaintView } from '../engine/paint-port-registry.js';
import type { PropertyActionsPort } from './property-actions-types';
import type { EditorStatusPort } from './editor-status-types';
import type { ViewportPort } from './viewport-types';
import { connectPaintPorts } from './paint-grouped-port-lifecycle';
import { awaitEditorPort, connectPaintPort } from './paint-mount-lifecycle';

const status: EditorStatusPort = { getValue: () => 'Ready', subscribe: () => () => {} };

// The type check fails when a line marked as an expected error starts to compile.
describe('Paint port names', () => {
  it('gives each consumer the type of its port', () => {
    const target = new EventTarget();
    const received = vi.fn();
    connectPaintPort(target, new EventTarget(), 'editor-status', (port) => {
      expectTypeOf(port).toEqualTypeOf<EditorStatusPort>();
      received(port.getValue('status'));
    });
    connectPaintPorts(target, new EventTarget(), { view: 'viewport-port', status: 'editor-status' }, (ports) => {
      expectTypeOf(ports.view).toEqualTypeOf<ViewportPort>();
      expectTypeOf(ports.status).toEqualTypeOf<EditorStatusPort>();
    });
    registerPaintPort(target, 'editor-status', status);
    expect(received).toHaveBeenCalledExactlyOnceWith('Ready');
  });

  it('rejects a misspelled name and a port of another type', () => {
    const target = new EventTarget();
    const receive = vi.fn();
    // @ts-expect-error the name is not a registered port
    awaitEditorPort(target, 'editor-state', receive);
    // @ts-expect-error a status port is not a viewport port
    registerPaintPort(target, 'viewport-port', status);
    // @ts-expect-error the request has no completion callback
    expect(requestPaintView(target, 'rename-layer', { name: 'Layer 1' })).toBe(false);
    expect(receive).not.toHaveBeenCalled();
  });

  it('closes the set of property actions', () => {
    const run = (commands: PropertyActionsPort['commands']) => Object.keys(commands);
    // @ts-expect-error every action needs a command
    expect(run({ projectSave: () => {} })).toEqual(['projectSave']);
    expectTypeOf<'projectSaved'>().not.toExtend<Parameters<Parameters<PropertyActionsPort['subscribe']>[0]>[0]>();
  });
});
