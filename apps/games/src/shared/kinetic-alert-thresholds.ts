// W01/Q03 alert thresholds over one observation window of KINETIC_EVENT and
// KINETIC_RUN_METRICS aggregates. Values come from the 06-engineering budgets
// and the proposed release SLOs; they trigger investigation, not an SLA claim.
export type KineticWindow = {
  tickP95Ms?: number;
  payloadBytesPerSecondPerClient?: number;
  pendingMax?: number;
  joins: number;
  rejects: number;
  capacityRejects: number;
  saveFailures: number;
  overloads: number;
  timeouts: number;
  clientErrors: number;
  pageReports: number;
};

export type KineticAlert = {
  id: 'tick-p95' | 'payload' | 'tick-backlog' | 'join-success' | 'save-failure' | 'overload' | 'client-errors';
  severity: 'warn' | 'page';
  value: number;
  limit: number;
};

export const ALERT_LIMITS = {
  tickP95Ms: 8,
  payloadBytesPerSecondPerClient: 64 * 1024,
  pendingMax: 60,
  joinSuccess: 0.995,
  minimumJoins: 20,
  clientErrorShare: 0.001,
} as const;

// Capacity rejects (room full) are expected and stay out of join success.
export function joinSuccess(window: KineticWindow) {
  const attempts = window.joins + window.rejects - window.capacityRejects;
  return attempts > 0 ? window.joins / attempts : 1;
}

export function kineticAlerts(window: KineticWindow): KineticAlert[] {
  const alerts: KineticAlert[] = [];
  const over = (
    id: KineticAlert['id'],
    value: number | undefined,
    limit: number,
    severity: KineticAlert['severity'],
  ) => {
    if (value !== undefined && Number.isFinite(value) && value > limit) alerts.push({ id, severity, value, limit });
  };
  over('tick-p95', window.tickP95Ms, ALERT_LIMITS.tickP95Ms, 'warn');
  over('payload', window.payloadBytesPerSecondPerClient, ALERT_LIMITS.payloadBytesPerSecondPerClient, 'warn');
  over('tick-backlog', window.pendingMax, ALERT_LIMITS.pendingMax - 1, 'warn');
  over('save-failure', window.saveFailures, 0, 'page');
  over('overload', window.overloads, 0, 'warn');
  const attempts = window.joins + window.rejects - window.capacityRejects;
  if (attempts >= ALERT_LIMITS.minimumJoins) {
    const success = joinSuccess(window);
    if (success < ALERT_LIMITS.joinSuccess)
      alerts.push({ id: 'join-success', severity: 'page', value: success, limit: ALERT_LIMITS.joinSuccess });
  }
  if (window.pageReports > 0)
    over('client-errors', window.clientErrors / window.pageReports, ALERT_LIMITS.clientErrorShare, 'warn');
  return alerts;
}
