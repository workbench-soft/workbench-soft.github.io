import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GitHubFailure } from '../src/github-api.ts';
import { preflight } from '../scripts/preflight.mjs';

const env = {
  GITHUB_APP_ID: '42',
  GITHUB_CLIENT_ID: 'client',
  GITHUB_CLIENT_SECRET: 'secret',
  GITHUB_APP_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----',
};
const app = { id: 42, client_id: 'client', owner: { login: 'workbench-soft', type: 'Organization' } };
const installation = {
  account: { login: 'workbench-soft', type: 'Organization' },
  suspended_at: null,
  permissions: { members: 'read', organization_self_hosted_runners: 'write' },
};
function fixture() {
  const messages: string[] = [];
  const deps = {
    appJwt: async () => 'jwt',
    github: async (path: string) => (path === '/app' ? app : installation),
    installationToken: async () => 'token',
    privateDefaultGroup: async () => 1,
    log: (message: string) => messages.push(message),
  };
  return { messages, deps };
}

test('preflight validates all five steps without logging credentials', async () => {
  const { deps, messages } = fixture();
  await preflight(env, deps);
  assert.equal(messages.length, 5);
  assert.match(messages.at(-1)!, /private-only Default runner group/);
  assert.doesNotMatch(messages.join(' '), /jwt|client|PRIVATE KEY|secret/);
});

test('preflight stops before API requests when key format or signing fails', async () => {
  const { deps, messages } = fixture();
  await assert.rejects(preflight({ ...env, GITHUB_APP_ID: 'invalid' }, deps), /credential format/);
  deps.appJwt = async () => {
    throw new Error('sensitive upstream message');
  };
  await assert.rejects(preflight(env, deps), /private key signing/);
  assert.equal(messages.length, 0);
});

test('preflight identifies mismatched App credentials', async () => {
  const { deps } = fixture();
  deps.github = async () => ({ ...app, client_id: 'other' });
  await assert.rejects(preflight(env, deps), /App identity/);
});

test('preflight distinguishes absent installation and approved permissions', async () => {
  const { deps } = fixture();
  deps.github = async (path) => {
    if (path === '/app') return app;
    throw new GitHubFailure(404);
  };
  await assert.rejects(preflight(env, deps), /organization installation and permissions \(HTTP 404\)/);
  const limited = { ...installation, permissions: { members: 'read', organization_self_hosted_runners: 'read' } };
  deps.github = async (path) => (path === '/app' ? app : limited);
  await assert.rejects(preflight(env, deps), /organization installation and permissions/);
});

test('preflight stops on token failure and reports only safe HTTP status', async () => {
  const { deps } = fixture();
  deps.installationToken = async () => {
    throw new GitHubFailure(422);
  };
  await assert.rejects(preflight(env, deps), /installation token \(HTTP 422\)/);
});

test('preflight never relaxes the private group policy', async () => {
  const { deps } = fixture();
  deps.privateDefaultGroup = async () => {
    throw new Error('private data');
  };
  await assert.rejects(preflight(env, deps), (error: Error) => {
    assert.match(error.message, /private-only Default runner group/);
    assert.doesNotMatch(error.message, /private data/);
    return true;
  });
});
