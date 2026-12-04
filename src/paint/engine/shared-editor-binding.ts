import type {
  SharedCanvasDocument,
  SharedEditorCommands,
  SharedEditorPort,
  SharedProjection,
} from '../collaboration/editor-port';

type Ports<Local, Prepared> = {
  busy: () => boolean;
  canAttach?: () => boolean;
  prepareLocal?: () => Promise<void>;
  prepare: (document: SharedCanvasDocument) => Prepared;
  capture: () => Local;
  enter: (document: Prepared) => void;
  restore: (local: Local) => void;
  apply: (updates: readonly SharedProjection[]) => void;
  cancel: () => void;
  refresh: () => void;
  exportProject: () => void;
};

// One exclusive lease suspends the local document without changing its history.
// This is an editor boundary, not authorization; the caller owns the room service.
export function createSharedEditorBinding<Local, Prepared>(ports: Ports<Local, Prepared>) {
  let binding: { local: Local; commands: SharedEditorCommands } | null = null;
  const port: SharedEditorPort = {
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
    access(tool: string) {
      return binding?.commands.access(tool) ?? { allowed: true, reason: null };
    },
    flush() {
      binding?.commands.flush();
    },
  };
}
