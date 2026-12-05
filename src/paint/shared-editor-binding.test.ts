import { describe, expect, it } from 'vitest';
import { editorBindingFixture as fixture } from './shared-editor-binding-fixture';

describe('shared editor lease', () => {
  it('restores the exact suspended local document and leaves old leases inert', () => {
    const f = fixture();
    const lease = f.binding.port.attach(f.document, f.commands);
    expect(f.artwork()).toBe('shared');
    expect(f.binding.access('brush').allowed).toBe(false);
    f.binding.flush();
    expect(f.commands.flush).toHaveBeenCalledOnce();
    lease.detach();
    expect(f.artwork()).toBe('local');
    expect(f.binding.active).toBe(false);
    expect(f.binding.access('brush').allowed).toBe(true);
    const next = f.binding.port.attach(f.document, f.commands);
    lease.detach();
    expect(f.artwork()).toBe('shared');
    expect(() => lease.apply([])).toThrow('ended');
    next.detach();
    expect(f.artwork()).toBe('local');
  });

  it('rejects attachment or projection during an active gesture', () => {
    const f = fixture();
    f.setBusy(true);
    expect(() => f.binding.port.attach(f.document, f.commands)).toThrow('Finish');
    expect(f.artwork()).toBe('local');
    f.setBusy(false);
    const lease = f.binding.port.attach(f.document, f.commands);
    expect(() => f.binding.port.attach(f.document, f.commands)).toThrow('Finish');
    f.setBusy(true);
    expect(() => lease.apply([])).toThrow('gesture');
    expect(f.ports.apply).not.toHaveBeenCalled();
    f.setBusy(false);
    lease.apply([]);
    expect(f.ports.apply).toHaveBeenCalledOnce();
  });

  it('restores local work after entry or gesture-cancellation failures', () => {
    const f = fixture();
    f.ports.refresh.mockImplementationOnce(() => {
      throw new Error('render failed');
    });
    expect(() => f.binding.port.attach(f.document, f.commands)).toThrow('render failed');
    expect(f.artwork()).toBe('local');
    expect(f.binding.active).toBe(false);
    const lease = f.binding.port.attach(f.document, f.commands);
    f.ports.cancel.mockImplementationOnce(() => {
      throw new Error('cancel failed');
    });
    expect(() => lease.detach()).toThrow('cancel failed');
    expect(f.artwork()).toBe('local');
    expect(f.binding.active).toBe(false);
  });
});
