// Generated from src/paint/engine/upscale-job.ts. Do not edit directly.
const message = (error) =>
  error instanceof Error ? error.message : typeof error === 'string' ? error : 'Upscaling failed.';
export function createUpscaleJobs(ports) {
  let active = null;
  function stop() {
    const job = active;
    if (!job) return;
    active = null;
    job.controller.abort();
    job.worker?.terminate();
    ports.running(false);
    ports.stopped();
  }
  function failed(error) {
    ports.clear();
    ports.feedback({ status: message(error) });
  }
  function begin(status) {
    if (active) return null;
    ports.clear();
    const job = { controller: new AbortController(), worker: null };
    active = job;
    ports.running(true);
    ports.feedback({ status });
    const current = () => active === job && !job.controller.signal.aborted;
    return {
      signal: job.controller.signal,
      current,
      own(worker) {
        if (!current()) {
          worker.terminate();
          return false;
        }
        job.worker = worker;
        return true;
      },
      feedback(patch) {
        if (current()) ports.feedback(patch);
      },
      fail(error) {
        if (!current()) return;
        stop();
        failed(error);
      },
      complete(result, original, status) {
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
