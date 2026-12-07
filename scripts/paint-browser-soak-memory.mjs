import { readFile } from 'node:fs/promises';

// Browser-process proportional set size is observational, not a complete GPU allocation counter.
export async function sampleSoakMemory(pageSession, browserSession) {
  await pageSession.send('HeapProfiler.collectGarbage');
  const heap = await pageSession.send('Runtime.getHeapUsage');
  const dom = await pageSession.send('Memory.getDOMCounters');
  return { heap, dom, ...(await sampleProcessMemory(browserSession)) };
}

export async function sampleProcessMemory(browserSession) {
  const { processInfo } = await browserSession.send('SystemInfo.getProcessInfo');
  const processes = [];
  for (const { id, type } of processInfo) {
    let pssBytes = null;
    try {
      const rollup = await readFile('/proc/' + id + '/smaps_rollup', 'utf8');
      const value = rollup.match(/^Pss:\s+(\d+)\s+kB$/m);
      if (value) pssBytes = Number(value[1]) * 1024;
    } catch {
      // Process exit or platform permissions are visible as missing samples.
    }
    processes.push({ id, type, pssBytes });
  }
  const pssBytes = processes.every((entry) => entry.pssBytes !== null)
    ? processes.reduce((sum, entry) => sum + entry.pssBytes, 0)
    : null;
  return { processes, pssBytes };
}
