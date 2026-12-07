const categories: [RegExp, string][] = [
  [/quota|daily.*limit|storage.*limit|too many.*(writes|reads)/i, 'quota-or-storage-limit'],
  [/blockConcurrencyWhile|constructor|initializ/i, 'initialization'],
  [/deadlock|hung|never.*resolv|unresolved promise/i, 'unresolved-operation'],
  [/does not exist|not found|no such|not exported/i, 'missing-resource'],
  [/not a function|not a constructor/i, 'invalid-runtime-method'],
  [/cannot read propert|undefined|null reference/i, 'invalid-runtime-reference'],
  [/storage|sqlite|database|transaction/i, 'storage-exception'],
  [/overloaded|rate.limit|too many requests/i, 'service-overload'],
  [/CPU time|out of memory|memory limit/i, 'resource-exhaustion'],
  [/internal error|internal failure|reset|disconnected/i, 'platform-or-remote-error'],
  [/TypeError/i, 'type-error'],
  [/ReferenceError/i, 'reference-error'],
  [/RangeError/i, 'range-error'],
];

type IncidentEvent = {
  $metadata?: { rayId?: string; service?: string; error?: string; errorTemplate?: string };
  $workers?: { executionModel?: string; outcome?: string };
};

export function incidentSummary(events: unknown[], ray: string) {
  return events.flatMap((value) => {
    if (!value || typeof value !== 'object') return [];
    const event = value as IncidentEvent;
    const metadata = event.$metadata;
    if (metadata?.service !== 'workbench-games' || metadata.rayId?.split('-')[0] !== ray) return [];
    const detail = [metadata.errorTemplate, metadata.error].filter((s) => typeof s === 'string').join(' ');
    const matches = categories.filter(([pattern]) => pattern.test(detail)).map(([, category]) => category);
    const model = event.$workers?.executionModel;
    const outcome = event.$workers?.outcome;
    // Fixed vocabulary only: never emit raw exception text, URLs, headers, identifiers or logs.
    return [
      {
        model: model === 'durableObject' || model === 'stateless' ? model : 'unknown',
        outcome: ['ok', 'exception', 'exceededCpu', 'exceededMemory', 'canceled', 'unknown'].includes(outcome ?? '')
          ? outcome
          : 'other',
        categories: detail ? (matches.length ? matches : ['unclassified-exception']) : [],
      },
    ];
  });
}
