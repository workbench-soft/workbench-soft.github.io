import { describe, expect, it } from 'vitest';
import { editorBindingFixture as fixture, startup } from './shared-editor-binding-fixture';

describe('shared editor startup readiness', () => {
  it('waits for delayed local recovery before checking idle state and protecting local artwork', async () => {
    const recovery = startup();
    const f = fixture({ ready: recovery.ready });
    f.setBusy(true);
    let settled = false;
    const preparing = f.binding.port.prepare!().then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);
    expect(f.ports.prepareLocal).not.toHaveBeenCalled();
    f.setBusy(false);
    recovery.resolve();
    await preparing;
    expect(f.ports.prepareLocal).toHaveBeenCalledOnce();
    expect(f.artwork()).toBe('local');
    const lease = f.binding.port.attach(f.document, f.commands);
    lease.detach();
    expect(f.artwork()).toBe('local');
  });

  it('still rejects active gestures and imports before forced local checkpoints after startup', async () => {
    const recovery = startup();
    const state = { starting: true, gesture: false, importing: false };
    const f = fixture({
      ready: recovery.ready,
      busy: () => state.starting || state.gesture || state.importing,
    });
    const preparing = f.binding.port.prepare!();
    state.starting = false;
    state.gesture = true;
    recovery.resolve();
    await expect(preparing).rejects.toThrow('Finish');
    expect(f.ports.prepareLocal).not.toHaveBeenCalled();
    state.gesture = false;
    state.importing = true;
    await expect(f.binding.port.prepare!()).rejects.toThrow('Finish');
    expect(f.ports.prepareLocal).not.toHaveBeenCalled();
    state.importing = false;
    await f.binding.port.prepare!();
    expect(f.ports.prepareLocal).toHaveBeenCalledOnce();
    expect(f.artwork()).toBe('local');
  });

  it('rejects an existing attachment without waiting for readiness', async () => {
    const recovery = startup();
    const f = fixture({ ready: recovery.ready });
    const lease = f.binding.port.attach(f.document, f.commands);
    await expect(f.binding.port.prepare!()).rejects.toThrow('Finish');
    expect(recovery.ready).not.toHaveBeenCalled();
    expect(f.ports.prepareLocal).not.toHaveBeenCalled();
    lease.detach();
  });

  it('rechecks the exclusive attachment after startup settles', async () => {
    const recovery = startup();
    const f = fixture({ ready: recovery.ready });
    const preparing = f.binding.port.prepare!();
    const lease = f.binding.port.attach(f.document, f.commands);
    recovery.resolve();
    await expect(preparing).rejects.toThrow('Finish');
    expect(f.ports.prepareLocal).not.toHaveBeenCalled();
    expect(f.artwork()).toBe('shared');
    lease.detach();
  });
});
