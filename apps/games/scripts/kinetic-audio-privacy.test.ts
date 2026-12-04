import { expect, it } from 'vitest';
import { audioTelemetryRoute } from './kinetic-audio-privacy.ts';

it.each([
  'https://static.cloudflareinsights.com/beacon.min.js',
  'https://cloudflareinsights.com/cdn-cgi/rum',
  'https://sub.cloudflareinsights.com/collect',
  'https://games.workbench-soft.com/cdn-cgi/rum?test=1',
  'https://127.0.0.1:8787/cdn-cgi/rum',
])('keeps audio test telemetry inside the fixture: %s', (url) => {
  expect(audioTelemetryRoute.test(url)).toBe(true);
});

it.each([
  'https://games.workbench-soft.com/games/kinetic/',
  'https://games.workbench-soft.com/games/_astro/sound-engine.example.js',
  'https://127.0.0.1:8787/games/kinetic/member',
  'https://cloudflareinsights.com.example/asset.js',
])('leaves actual app and unrelated requests intact: %s', (url) => {
  expect(audioTelemetryRoute.test(url)).toBe(false);
});
