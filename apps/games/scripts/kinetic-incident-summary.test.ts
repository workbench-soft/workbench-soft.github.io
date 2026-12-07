import { expect, it } from 'vitest';
import { incidentSummary } from './kinetic-incident-summary.ts';

const ray = 'a666e60f2c1c4508';

it('retains only fixed error classifications for the specified synthetic request', () => {
  const events = [
    {
      $metadata: {
        rayId: ray + '-ATL',
        service: 'workbench-games',
        error: 'TypeError: Cannot read properties of undefined (reading secret-value)',
      },
      $workers: { executionModel: 'durableObject', outcome: 'exception' },
      source: { token: 'never-print-this' },
    },
    { $metadata: { rayId: 'unrelated', service: 'workbench-games', error: 'private message' } },
    { $metadata: { rayId: ray, service: 'other-worker', error: 'other service' } },
  ];
  expect(incidentSummary(events, ray)).toEqual([
    { model: 'durableObject', outcome: 'exception', categories: ['invalid-runtime-reference', 'type-error'] },
  ]);
});

it('does not disclose unclassified errors or unexpected outcome values', () => {
  expect(
    incidentSummary(
      [{ $metadata: { rayId: ray, service: 'workbench-games', error: 'sensitive' }, $workers: { outcome: 'secret' } }],
      ray,
    ),
  ).toEqual([{ model: 'unknown', outcome: 'other', categories: ['unclassified-exception'] }]);
});
