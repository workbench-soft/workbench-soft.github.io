/**
 * Q01: the pure rules that decide what a player may do and what counts as a win.
 * A mistake here lets somebody cheat, lose a design or enter a room without a right,
 * so 90% of their branches need a test. Screens and drawing code stay out on purpose.
 */
const shared = (names: string) => names.split(' ').map((name) => `src/shared/machine-${name}.ts`);
const worker = (names: string) => names.split(' ').map((name) => `worker/machine-${name}.ts`);

export const CRITICAL_RULES: Record<string, string[]> = {
  permissions: [
    ...shared('participant room-policy role-placement mode-policy mode-guards mode-roles mode-rules mode-turns'),
    ...worker('member-cookie member-admission member-capability member-socket private-admission private-body'),
    ...worker('private-invites private-invite-http private-path private-roles private-router'),
    ...worker('room-members room-gate mode-gate peer-access peer-admission room-delete'),
  ],
  budgets: [
    ...shared('resource-budget inventory mission-connections custom-inventory custom-stock custom-connections'),
    ...shared('run-timebase custom-time run-lifecycle'),
    ...worker('rate-limit peer-quota room-ingress'),
  ],
  goals: [
    ...shared('objectives objective-match goal-evidence goal-tolerances genre-goals hole-goal custom-goals'),
    ...shared('delivery-checks evidence-ports evidence-roles evidence-timing friction-evidence transmission-evidence'),
    ...shared('mode-evaluate mode-competition'),
  ],
  schema: [
    ...shared('input-validation blueprint-schema blueprint-backup room-record room-records room-round-schema'),
    ...shared('room-round-migrate space-migrate terrain-migrate terrain-validation geometry-validation'),
    ...shared('mission-validation mechanical-validation circuit-validation device-validation fire-validation'),
    ...shared('launcher-validation run-validation stored-link history-decode custom-json edit-envelope'),
  ],
  signals: [
    ...shared('signals signal-graph signal-order signal-evidence logic-gates set-reset register button-pulse'),
    ...shared('stateful-signals rocker-signals low-signal-trace wires wire-roles'),
  ],
};

export const BRANCH_TARGET = 90;
