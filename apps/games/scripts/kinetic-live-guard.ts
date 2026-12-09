// Live tests open rooms on games.workbench-soft.com, and rooms share the account's
// 100,000 Durable Object rows a day with players. They run only in GitHub Actions:
// the daily sweep, or a dispatch that passed the write check. specs/kinetic-room-quota.md
const liveHost = 'games.workbench-soft.com';

export function liveRunAllowed(origin: string, env: NodeJS.ProcessEnv = process.env) {
  return new URL(origin).hostname !== liveHost || env.GITHUB_ACTIONS === 'true';
}

export function requireLiveRunner(origin = `https://${liveHost}`) {
  if (liveRunAllowed(origin)) return;
  console.error(
    `Live tests against ${liveHost} run only in GitHub Actions. Test against local wrangler ` +
      '(KINETIC_TEST_ORIGIN=http://127.0.0.1:8787), or dispatch the workflow. See specs/kinetic-room-quota.md.',
  );
  process.exit(2);
}
