import type { ModelViewPatch } from './model-lifecycle-types.js';

type Task = { signal: AbortSignal; current(): boolean; update(patch: ModelViewPatch): void };
type Options = { downloading?: boolean; cancelled: string; resetOptions?: boolean };
type Ports = {
  current(): AbortController | null;
  set(controller: AbortController | null): void;
  upscaling(): boolean;
  busy(value: boolean): void;
  update(patch: ModelViewPatch): void;
  options(): void;
  refresh(): Promise<void>;
};

export function createModelOperations(ports: Ports) {
  async function run(options: Options, work: (task: Task) => Promise<void>) {
    if (ports.current() || ports.upscaling()) return;
    const controller = new AbortController();
    ports.set(controller);
    ports.busy(true);
    ports.update({ busy: true, downloading: Boolean(options.downloading), downloadProgress: null });
    const owned = () => ports.current() === controller;
    const current = () => owned() && !controller.signal.aborted;
    try {
      await work({
        signal: controller.signal,
        current,
        update: (patch) => {
          if (current()) ports.update(patch);
        },
      });
      if (owned() && controller.signal.aborted) ports.update({ downloadStatus: options.cancelled });
    } catch (error) {
      if (owned())
        ports.update({
          downloadStatus: controller.signal.aborted
            ? options.cancelled
            : error instanceof Error
              ? error.message
              : 'Could not update model storage.',
        });
    } finally {
      if (owned()) {
        ports.set(null);
        const busy = ports.upscaling();
        ports.busy(busy);
        ports.update({ busy, downloading: false, downloadProgress: null });
        if (options.resetOptions !== false) ports.options();
        await ports.refresh();
      }
    }
  }
  return { run };
}

export type ModelOperations = ReturnType<typeof createModelOperations>;
