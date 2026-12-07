const categories: [RegExp, string][] = [
  [/free tier|daily limit|daily allowance|exceeded.*(?:limit|allowance)|limit.*exceeded/i, 'service-limit'],
  [/will never generate a response|promise.*never.*(?:resolve|settle)/i, 'no-response'],
  [/different request|outside.*request|I\/O.*context/i, 'request-context'],
  [/not allowed|not permitted|not supported|permission denied|unauthorized|forbidden/i, 'runtime-restriction'],
  [/temporarily unavailable|unavailable|not available|could not connect/i, 'service-unavailable'],
  [/binding|namespace|migration|class name|class.*export/i, 'binding-or-migration'],
  [/SQLITE_FULL|SQLITE_BUSY|SQLITE_CORRUPT/i, 'sqlite-error-code'],
  [/already.*closed|invalid.*state|aborted|cancelled|canceled/i, 'operation-interrupted'],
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
  $metadata?: {
    rayId?: string;
    service?: string;
    error?: string;
    errorTemplate?: string;
    message?: string;
    messageTemplate?: string;
    spanStatusMessage?: string;
  };
  source?: unknown;
  $workers?: { executionModel?: string; outcome?: string };
};

// Inspect only exception/message fields, never arbitrary event payloads or headers.
function exceptionFields(value: unknown, depth = 0): string[] {
  if (typeof value === 'string') return [value.slice(0, 4096)];
  if (!value || typeof value !== 'object' || depth >= 3) return [];
  if (Array.isArray(value)) return value.slice(0, 8).flatMap((item) => exceptionFields(item, depth + 1));
  const fields = value as Record<string, unknown>;
  return ['name', 'message', 'error', 'exception', 'exceptions', 'errorMessage', 'errorName', 'stack'].flatMap((key) =>
    exceptionFields(fields[key], depth + 1),
  );
}

export function incidentSummary(events: unknown[], ray: string) {
  return events.flatMap((value) => {
    if (!value || typeof value !== 'object') return [];
    const event = value as IncidentEvent;
    const metadata = event.$metadata;
    if (metadata?.service !== 'workbench-games' || metadata.rayId?.split('-')[0] !== ray) return [];
    const detail = [
      metadata.errorTemplate,
      metadata.error,
      metadata.messageTemplate,
      metadata.message,
      metadata.spanStatusMessage,
      ...exceptionFields(event.source),
    ]
      .filter((s) => typeof s === 'string')
      .join(' ');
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
