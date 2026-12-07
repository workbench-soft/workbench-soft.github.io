import type { ReplayDocument } from '../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';

export type ReplayView = {
  status: 'empty' | 'loading' | 'preparing' | 'ready' | 'error';
  tick: number;
  document?: ReplayDocument;
  index?: ReplayIndex;
  message?: string;
  generation?: number;
};
type Response =
  | { t: 'progress'; tick: number }
  | { t: 'ready'; document: ReplayDocument; index: ReplayIndex }
  | { t: 'error'; message: string };
export class ReplaySession {
  view: ReplayView = { status: 'empty', tick: 0 };
  private worker?: Worker;
  private abort?: AbortController;
  private generation = 0;
  constructor(
    private readonly changed: (view: ReplayView) => void,
    private readonly makeWorker = () => new Worker(new URL('./replay-worker.ts', import.meta.url), { type: 'module' }),
  ) {}
  private show(view: ReplayView) {
    this.view = view;
    this.changed(view);
  }
  cancel(message = 'Replay preparation cancelled. Choose a run to preview.') {
    this.generation++;
    this.abort?.abort();
    this.worker?.terminate();
    this.worker = this.abort = undefined;
    this.show({ status: 'empty', tick: 0, message });
  }
  async open(read: (signal: AbortSignal) => Promise<unknown>) {
    this.cancel();
    const generation = this.generation,
      abort = new AbortController();
    this.abort = abort;
    this.show({ status: 'loading', tick: 0, message: 'Reading replay…' });
    try {
      const value = await read(abort.signal);
      if (generation !== this.generation) return;
      const worker = this.makeWorker();
      this.worker = worker;
      this.show({ status: 'preparing', tick: 0, message: 'Rebuilding fixed physics ticks…' });
      worker.addEventListener('message', (event: MessageEvent<Response>) => {
        if (generation !== this.generation || this.worker !== worker) return;
        const result = event.data;
        if (result.t === 'progress') this.show({ ...this.view, tick: result.tick });
        else {
          worker.terminate();
          this.worker = undefined;
          if (result.t === 'error') this.show({ status: 'error', tick: 0, message: result.message });
          else
            this.show({
              status: 'ready',
              generation,
              tick: result.document.checkpoint.tick,
              document: result.document,
              index: result.index,
              message: 'Replay ready. Your workshop is unchanged.',
            });
        }
      });
      worker.addEventListener('error', () => {
        if (generation !== this.generation) return;
        worker.terminate();
        this.worker = undefined;
        this.show({ status: 'error', tick: 0, message: 'Replay worker could not start. Reload and try again.' });
      });
      worker.postMessage(value, []);
    } catch (error) {
      if (generation === this.generation)
        this.show({
          status: 'error',
          tick: 0,
          message: error instanceof Error ? error.message : 'Replay could not be opened.',
        });
    }
  }
  dispose() {
    this.generation++;
    this.abort?.abort();
    this.worker?.terminate();
    this.worker = this.abort = undefined;
  }
}
