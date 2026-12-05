type WorkerResource = { terminate(): void };
type Feedback = { status?: string; progress?: number | null };
type Ports = {
  clear(): void;
  running(value: boolean): void;
  feedback(patch: Feedback): void;
  complete(result: HTMLCanvasElement, original: HTMLCanvasElement): void;
  stopped(): void;
};
type Job = { controller: AbortController; worker: WorkerResource | null };
const message = (error: unknown) =>
  error instanceof Error ? error.message : typeof error === 'string' ? error : 'Upscaling failed.';

export function createUpscaleJobs(ports: Ports) {
  let active: Job | null = null;
  function stop() {
    const job = active;
    if (!job) return;
    active = null;
    job.controller.abort();
    job.worker?.terminate();
    ports.running(false);
    ports.stopped();
  }
  function failed(error: unknown) {
    ports.clear();
    ports.feedback({ status: message(error) });
  }
  function begin(status: string) {
    if (active) return null;
    ports.clear();
    const job: Job = { controller: new AbortController(), worker: null };
    active = job;
    ports.running(true);
    ports.feedback({ status });
    const current = () => active === job && !job.controller.signal.aborted;
    return {
      signal: job.controller.signal,
      current,
      own(worker: WorkerResource) {
        if (!current()) {
          worker.terminate();
          return false;
        }
        job.worker = worker;
        return true;
      },
      feedback(patch: Feedback) {
        if (current()) ports.feedback(patch);
      },
      fail(error: unknown) {
        if (!current()) return;
        stop();
        failed(error);
      },
      complete(result: HTMLCanvasElement, original: HTMLCanvasElement, status: string) {
        if (!current()) return;
        stop();
        try {
          ports.complete(result, original);
          ports.feedback({ status });
        } catch (error) {
          failed(error);
        }
      },
    };
  }
  return { begin, stop, busy: () => active !== null };
}

export type UpscaleJobs = ReturnType<typeof createUpscaleJobs>;
