// Generated from src/paint/engine/shared-editor-binding.ts. Do not edit directly.
export function createSharedEditorBinding(ports) {
  let binding = null;
  const port = {
    busy: ports.busy,
    exportProject: ports.exportProject,
    async prepare() {
      if (binding || ports.busy()) throw new Error('Finish the current edit before joining a shared project.');
      await ports.prepareLocal?.();
    },
    attach(document, commands) {
      if (binding || ports.busy() || ports.canAttach?.() === false)
        throw new Error('Finish the current edit before joining a shared project.');
      const prepared = ports.prepare(document);
      const current = { local: ports.capture(), commands };
      binding = current;
      try {
        ports.enter(prepared);
        ports.refresh();
      } catch (error) {
        binding = null;
        ports.restore(current.local);
        throw error;
      }
      return {
        apply(updates) {
          if (binding !== current) throw new Error('Shared editor attachment has ended.');
          if (ports.busy()) throw new Error('Wait for the current gesture before projecting shared changes.');
          ports.apply(updates);
        },
        refresh() {
          if (binding === current) ports.refresh();
        },
        detach() {
          if (binding !== current) return;
          try {
            ports.cancel();
          } finally {
            binding = null;
            ports.restore(current.local);
            ports.refresh();
          }
        },
      };
    },
  };
  return {
    port,
    get active() {
      return binding !== null;
    },
    get commands() {
      return binding?.commands;
    },
    access(tool) {
      return binding?.commands.access(tool) ?? { allowed: true, reason: null };
    },
    flush() {
      binding?.commands.flush();
    },
  };
}
