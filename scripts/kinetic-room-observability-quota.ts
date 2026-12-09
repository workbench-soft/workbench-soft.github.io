type Data = Record<string, unknown>;
const object = (value: unknown): Data =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Data) : {};
const dayMs = 86_400_000;
const date = (time: number) => new Date(time).toISOString().slice(0, 10);

function days(now: number) {
  return [date(now - dayMs), date(now)];
}

export function roomQuotaQuery(account: string, now: number) {
  if (!/^[a-f0-9]{32}$/i.test(account)) throw Error('Invalid analytics account');
  const [previous, current] = days(now);
  const filter = `filter: {date_geq: "${previous}", date_leq: "${current}"}, limit: 2`;
  // Account-wide limits; intentionally do not group by namespace, object or source.
  return `{ viewer { accounts(filter: {accountTag: "${account}"}) {
    periodic: durableObjectsPeriodicGroups(${filter}) {
      dimensions { date }
      sum { rowsWritten rowsRead duration }
    }
    invocations: durableObjectsInvocationsAdaptiveGroups(${filter}) {
      dimensions { date }
      sum { requests }
    }
  } } }`;
}

function metric(groups: unknown, day: string, key: string): number | null {
  if (!Array.isArray(groups) || groups.length > 2) return null;
  const matches = groups.filter((group) => object(object(group).dimensions).date === day);
  if (matches.length !== 1) return null;
  const value = object(object(matches[0]).sum)[key];
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

export function roomQuotaEvidence(value: unknown, now: number) {
  const response = object(value);
  if (
    response.errors !== undefined &&
    response.errors !== null &&
    (!Array.isArray(response.errors) || response.errors.length)
  )
    return null;
  const accounts = object(object(response.data).viewer).accounts;
  if (!Array.isArray(accounts) || accounts.length !== 1) return null;
  const account = object(accounts[0]);
  if (!Array.isArray(account.periodic) || !Array.isArray(account.invocations)) return null;
  return days(now).map((day) => ({
    date: day,
    rowsWritten: metric(account.periodic, day, 'rowsWritten'),
    rowsRead: metric(account.periodic, day, 'rowsRead'),
    durationGbSeconds: metric(account.periodic, day, 'duration'),
    requestsEstimate: metric(account.invocations, day, 'requests'),
  }));
}

export async function queryRoomQuotaUsage(account: string, token: string, now = Date.now(), request = fetch) {
  if (!token) throw Error('Analytics credentials unavailable');
  const response = await request('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: roomQuotaQuery(account, now) }),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  return {
    status: response.status,
    days: response.ok ? roomQuotaEvidence(await response.json(), now) : null,
  };
}
