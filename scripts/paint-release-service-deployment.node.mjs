import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./paint-production-service-deployment.sh', import.meta.url));
const sha = 'a'.repeat(40);
const run = { path: '.github/workflows/paint-service.yml', head_branch: 'main', conclusion: 'success', head_sha: sha };
const publishStep = { name: 'Provision private assets and deploy authenticated rooms', conclusion: 'success' };
const verifyStep = { name: 'Verify the exact published service release', conclusion: 'success' };
const jobs = (steps) => ({ jobs: [{ name: 'deploy', conclusion: 'success', steps }] });

function resolve({ id = '42', expected = '', metadata = run, result = jobs([publishStep, verifyStep]) } = {}) {
  const scratch = mkdtempSync(join(tmpdir(), 'paint-release-service-'));
  try {
    const output = join(scratch, 'output');
    const summary = join(scratch, 'summary');
    for (const file of [output, summary]) writeFileSync(file, '');
    writeFileSync(
      join(scratch, 'gh'),
      '#!/bin/sh\ncase "$*" in\n  */jobs*) printf "%s\\n" "$MOCK_JOBS";;\n' +
        '  *actions/runs/42) printf "%s\\n" "$MOCK_RUN";;\n  *) exit 1;;\nesac\n',
      { mode: 0o755 },
    );
    const resultProcess = spawnSync('bash', [script], {
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: scratch + ':' + process.env.PATH,
        GITHUB_REPOSITORY: 'example/paint',
        GITHUB_OUTPUT: output,
        GITHUB_STEP_SUMMARY: summary,
        SERVICE_DEPLOYMENT_RUN_ID: id,
        EXPECTED_SERVICE_SHA: expected,
        MOCK_RUN: JSON.stringify(metadata),
        MOCK_JOBS: JSON.stringify(result),
      },
    });
    assert.ifError(resultProcess.error);
    return {
      status: resultProcess.status,
      error: resultProcess.stderr,
      output: readFileSync(output, 'utf8'),
      summary: readFileSync(summary, 'utf8'),
    };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

test('pins the successful deployed service SHA and links the workflow run', () => {
  const result = resolve({ expected: sha });
  assert.equal(result.status, 0);
  assert.equal(result.output, `sha=${sha}\n`);
  assert.match(result.summary, /example\/paint\/actions\/runs\/42/);
});

test('preserves SHA-only input and editor-only mode', () => {
  assert.equal(resolve({ id: '', expected: sha }).output, `sha=${sha}\n`);
  assert.equal(resolve({ id: '' }).output, '');
});

test('rejects malformed or inconsistent inputs', () => {
  assert.match(resolve({ id: 'wrong' }).error, /must be numeric/);
  assert.match(resolve({ expected: 'main' }).error, /full commit SHA/);
  assert.match(resolve({ expected: 'b'.repeat(40) }).error, /does not match the requested run source/);
});

test('rejects a wrong workflow, non-main branch, or failed run', () => {
  for (const override of [
    { path: '.github/workflows/pages.yml' },
    { head_branch: 'other' },
    { conclusion: 'failure' },
  ]) {
    assert.match(resolve({ metadata: { ...run, ...override } }).error, /successful Paint service run on main/);
  }
});

test('rejects green wrappers when publishing or verification was skipped', () => {
  for (const steps of [[publishStep], [{ ...publishStep, conclusion: 'skipped' }, verifyStep]]) {
    const result = resolve({ result: jobs(steps) });
    assert.equal(result.status, 1);
    assert.equal(result.output, '');
    assert.match(result.error, /did not publish and verify/);
  }
});
