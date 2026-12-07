import assert from 'node:assert/strict';

const source = 'https://raw.githubusercontent.com/workbench-soft/local-ci/main';
export const urls = {
  health: 'https://runners.workbench-soft.com/health',
  page: 'https://workbench-soft.com/runners/',
  mac: `${source}/setup-runner.sh`,
  windows: `${source}/setup-runner.ps1`,
};

async function readPublic(name, url, request) {
  const started = performance.now();
  const response = await request(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    headers: { Accept: name === 'health' ? 'application/json' : 'text/plain, text/html, */*' },
  });
  assert.equal(response.status, 200, `${name}: expected HTTP 200, received ${response.status}`);
  const body = await response.text();
  assert.ok(body.length > 0 && body.length < 512000, `${name}: missing or oversized response`);
  return { body, duration: Math.round(performance.now() - started) };
}

export async function checkRunnerProduction(request = fetch, report = console.log) {
  const names = Object.keys(urls);
  const settled = await Promise.allSettled(
    names.map((name) => readPublic(name, urls[name], request)),
  );
  const failures = settled.flatMap((result, i) =>
    result.status === 'rejected' ? [new Error(`${names[i]}: ${result.reason?.message ?? result.reason}`)] : [],
  );
  if (failures.length) throw new AggregateError(failures, 'Runner production endpoints failed');
  const replies = Object.fromEntries(names.map((name, i) => [name, settled[i].value]));
  let health;
  try {
    health = JSON.parse(replies.health.body);
  } catch {
    throw new Error('Enrollment health did not return valid JSON');
  }
  assert.equal(health?.ready, true, 'Enrollment service is not ready for member registration');
  assert.match(replies.page.body, /id="mac-command"/);
  assert.match(replies.page.body, /id="windows-command"/);
  assert.match(replies.page.body, /setup-runner[.]sh/);
  assert.match(replies.page.body, /setup-runner[.]ps1/);
  assert.match(replies.page.body, /Lite starts with 8 GiB/);
  assert.match(replies.mac.body, /WBS_RUNNER_PROFILE=lite/);
  assert.match(replies.mac.body, /WBS_RUNNER_PROFILE=full/);
  assert.match(replies.windows.body, /Lite needs 8 GiB/);
  assert.match(replies.windows.body, /Full needs 35 GiB/);
  report(`Runner production smoke passed: ${names.map((n) => `${n} ${replies[n].duration}ms`).join(', ')}`);
  return { ready: true, durations: Object.fromEntries(names.map((n) => [n, replies[n].duration])) };
}

if (import.meta.main) {
  try {
    await checkRunnerProduction();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
