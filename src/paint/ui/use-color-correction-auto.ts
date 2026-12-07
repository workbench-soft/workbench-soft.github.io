import { useEffect, useRef, useState } from 'react';
import { startAutoCorrection } from './color-correction-auto-runner';
import type { AutoResult, AutoWork } from './color-correction-auto-job';

type AutoStatus = 'idle' | 'running' | 'cancelled' | 'error';

export function useCorrectionAuto() {
  const active = useRef<{ cancel: () => void } | null>(null);
  const [status, setStatus] = useState<AutoStatus>('idle');

  useEffect(
    () => () => {
      const job = active.current;
      active.current = null;
      job?.cancel();
    },
    [],
  );

  function stop() {
    const job = active.current;
    if (!job) return false;
    active.current = null;
    job.cancel();
    return true;
  }

  return {
    status,
    cancel() {
      if (!stop()) return false;
      setStatus('cancelled');
      return true;
    },
    clear() {
      stop();
      setStatus('idle');
    },
    run(work: AutoWork, deliver: (result: AutoResult) => void) {
      stop();
      setStatus('running');
      const job = { cancel: () => {} };
      active.current = job;
      job.cancel = startAutoCorrection(work, (result) => {
        if (active.current !== job) return;
        active.current = null;
        if (!result) {
          setStatus('error');
          return;
        }
        deliver(result);
        setStatus('idle');
      });
    },
  };
}
