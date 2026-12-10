// G02 launchers and G03 strikers: one-shot projectiles, a punch and a falling hammer.
export const LAUNCHER_CATEGORY = {
  id: 'launchers-and-strikers',
  target: 4,
  families: [
    ['fire-launcher', ['cannon']],
    ['rope-launcher', ['toyGun']],
    ['spring-punch', ['springGlove']],
    ['latch-strike', ['latchHammer']],
  ],
} as const;
