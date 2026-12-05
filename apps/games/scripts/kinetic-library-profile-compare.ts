import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

type Profile = {
  browser: string;
  release: { commit: string } | null;
  actual: {
    catalogueRows: number;
    domElements: number;
    medianInputToPaintMs: number;
    p95InputToPaintMs: number;
    maximumInputToPaintMs: number;
    samples: unknown[];
  };
  inventory: { placementToInventoryPaintMs: number; includesTransport: boolean };
  synthetic: { rows: number; elements: number; mountDomLayoutMs: number; inputToPaintMs: number[] };
};

const [baselinePath, candidatePath] = process.argv.slice(2);
assert.ok(baselinePath && candidatePath, 'Provide baseline and candidate JSON report paths');
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8')) as Profile;
const candidate = JSON.parse(readFileSync(candidatePath, 'utf8')) as Profile;
assert.equal(candidate.browser, baseline.browser, 'Both profiles use the same hosted browser');
assert.equal(candidate.actual.catalogueRows, baseline.actual.catalogueRows, 'Compare the same actual catalogue');
for (const profile of [baseline, candidate]) {
  assert.ok(profile.actual.catalogueRows > 0 && profile.actual.samples.length >= 23);
  assert.equal(profile.synthetic.rows, 256, 'Synthetic stress remains separate from actual catalogue size');
  assert.equal(profile.inventory.includesTransport, true);
}
const row = (label: string, before: number, after: number) => {
  assert.ok(Number.isFinite(before) && Number.isFinite(after));
  return `| ${label} | ${before.toFixed(2)} | ${after.toFixed(2)} | ${(after - before).toFixed(2)} |`;
};
console.log(
  [
    '## Library profile comparison',
    '',
    `Browser: ${candidate.browser}. Deployed baseline: ${baseline.release?.commit ?? 'unavailable'}. Candidate: ${candidate.release?.commit ?? 'local build'}.`,
    '',
    '| Measurement | Baseline | Candidate | Difference |',
    '| --- | ---: | ---: | ---: |',
    row('Actual catalogue rows', baseline.actual.catalogueRows, candidate.actual.catalogueRows),
    row('Actual library DOM elements', baseline.actual.domElements, candidate.actual.domElements),
    row(
      'Actual input-to-paint median (ms)',
      baseline.actual.medianInputToPaintMs,
      candidate.actual.medianInputToPaintMs,
    ),
    row('Actual input-to-paint p95 (ms)', baseline.actual.p95InputToPaintMs, candidate.actual.p95InputToPaintMs),
    row(
      'Actual input-to-paint maximum (ms)',
      baseline.actual.maximumInputToPaintMs,
      candidate.actual.maximumInputToPaintMs,
    ),
    row(
      'Placement-to-stock paint, including transport (ms)',
      baseline.inventory.placementToInventoryPaintMs,
      candidate.inventory.placementToInventoryPaintMs,
    ),
    row('Synthetic 256-replica DOM elements', baseline.synthetic.elements, candidate.synthetic.elements),
    row(
      'Synthetic synchronous DOM mount/layout (ms)',
      baseline.synthetic.mountDomLayoutMs,
      candidate.synthetic.mountDomLayoutMs,
    ),
    '',
    'Actual samples use native input through two animation frames. Inventory timing includes server/transport latency.',
    'Synthetic DOM clones are not additional production kinds and do not measure Preact reconciliation.',
    candidate.actual.p95InputToPaintMs > 100 || candidate.synthetic.mountDomLayoutMs > 50
      ? 'Review threshold exceeded: repeat in isolation and identify the source before considering virtualization.'
      : 'Candidate is within the documented 100ms actual p95 and 50ms synthetic mount/layout review thresholds.',
  ].join('\n'),
);
