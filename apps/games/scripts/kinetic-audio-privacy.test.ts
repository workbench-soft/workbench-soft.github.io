import { expect, it } from 'vitest';
import { audioPrivacyPolicy, audioTelemetryRoute } from './kinetic-audio-privacy.ts';

it.each([
  'https://static.cloudflareinsights.com/beacon.min.js',
  'https://cloudflareinsights.com/cdn-cgi/rum',
  'https://sub.cloudflareinsights.com/collect',
  'https://games.workbench-soft.com/cdn-cgi/rum?test=1',
  'https://127.0.0.1:8787/cdn-cgi/rum',
  'https://static.cloudflareinsights.com:8443/beacon.min.js',
])('keeps audio test telemetry inside the fixture: %s', (url) => {
  expect(audioTelemetryRoute.test(url)).toBe(true);
});

it.each([
  'https://games.workbench-soft.com/games/kinetic/',
  'https://games.workbench-soft.com/games/_astro/sound-engine.example.js',
  'https://127.0.0.1:8787/games/kinetic/member',
  'https://cloudflareinsights.com.example/asset.js',
  'https://games.workbench-soft.com/cdn-cgi/rumour',
  'https://games.workbench-soft.com/api/kinetic/campaign-hint?mission=1',
])('leaves actual app and unrelated requests intact: %s', (url) => {
  expect(audioTelemetryRoute.test(url)).toBe(false);
});

it('limits connection paths without blocking the actual campaign hint API', () => {
  const policy = audioPrivacyPolicy('https://games.workbench-soft.com');
  const connections = policy.split('connect-src ')[1]!.split(' ');
  expect(connections).toEqual([
    'https://games.workbench-soft.com/games/',
    'wss://games.workbench-soft.com/games/',
    'https://games.workbench-soft.com/api/kinetic/campaign-hint',
  ]);
  expect(connections).not.toContain("'self'");
  expect(policy).not.toContain('cdn-cgi');
});
