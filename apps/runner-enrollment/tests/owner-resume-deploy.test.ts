import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installedApp } from '../scripts/setup-install.mjs';
import { activeSetup } from '../scripts/setup-deploy.mjs';
import { appSlug } from '../scripts/setup-state.mjs';

const app = { id: 42, slug: appSlug };

test('installation discovery handles pagination, suspension and unknown visibility', async () => {
  const found = { app_id: app.id, app_slug: app.slug, suspended_at: null };
  assert.equal(await installedApp(app, async () => [{ installations: [] }, { installations: [found] }]), true);
  assert.equal(await installedApp(app, async () => [{ installations: [] }]), false);
  assert.equal(await installedApp(app, async () => null), undefined);
  await assert.rejects(
    installedApp(app, async () => [{ installations: [{ ...found, suspended_at: 'today' }] }]),
    /suspended/,
  );
});

test('retry attaches only to a pending owner deployment, never a completed or unrelated run', () => {
  const run = { displayTitle: 'Runner enrollment · 73f78a41-8de7-4f41-8cb3-02a7cb9c51f3', status: 'in_progress' };
  assert.equal(activeSetup([{ ...run, status: 'completed' }, { ...run, displayTitle: 'Other' }, run]), run);
  assert.equal(activeSetup([{ ...run, status: 'completed' }]), undefined);
});
