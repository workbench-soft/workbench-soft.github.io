import { availableParallelism, cpus, freemem, release, totalmem } from 'node:os';
import { readFile } from 'node:fs/promises';

export async function startupEnvironment(browser, playwrightVersion) {
  const optional = (path) =>
    readFile(path, 'utf8').then(
      (text) => text.trim(),
      () => null,
    );
  return {
    browser: browser.version(),
    playwright: playwrightVersion,
    node: process.version,
    platform: process.platform,
    architecture: process.arch,
    kernel: release(),
    cpuModel: cpus()[0]?.model,
    logicalCpusReported: cpus().length,
    availableParallelism: availableParallelism(),
    reportedMemoryBytes: totalmem(),
    reportedFreeMemoryBytes: freemem(),
    cgroupCpuMax: await optional('/sys/fs/cgroup/cpu.max'),
    cgroupMemoryMax: await optional('/sys/fs/cgroup/memory.max'),
    profile: 'Shared Linux container; headless Chromium; no network or CPU throttling; localhost HTTP/1.1.',
    cache: 'Fresh context and storage per sample; CDP HTTP cache disabled; server no-store; service workers blocked.',
    compression: 'Precomputed gzip level 9, identical shell and dependency files, same server and origin.',
    timing:
      'Navigation start to installed final editor ports, visible layer state and idle editor; two RAFs also recorded.',
  };
}

export function summarizeStartup(samples) {
  const keys = ['readyMs', 'frameReadyMs', 'requests', 'transferredBytes', 'encodedBodyBytes', 'decodedBodyBytes'];
  return Object.fromEntries(
    [...new Set(samples.map((sample) => sample.variant))].map((variant) => {
      const group = samples.filter((sample) => sample.variant === variant);
      const metrics = Object.fromEntries(
        keys.map((key) => {
          const sorted = group.map((sample) => sample[key]).sort((a, b) => a - b);
          const quantile = (fraction) => {
            const offset = (sorted.length - 1) * fraction;
            const lower = Math.floor(offset);
            return sorted[lower] + (sorted[Math.ceil(offset)] - sorted[lower]) * (offset - lower);
          };
          return [
            key,
            { min: sorted[0], median: quantile(0.5), p10: quantile(0.1), p90: quantile(0.9), max: sorted.at(-1) },
          ];
        }),
      );
      return [variant, { count: group.length, ...metrics }];
    }),
  );
}
