import assert from 'node:assert/strict';
import { playlist, soundtrackBase, type SoundtrackMode } from '../src/kinetic/soundtrack-manifest.ts';

const origin = 'https://games.workbench-soft.com';
const modes = [
  'campaign:gravity',
  'campaign:workshop',
  'campaign:logic',
  'campaign:master',
  'campaign:depth',
] as const satisfies readonly SoundtrackMode[];

function request(fetcher: typeof fetch, path: string, range = false) {
  return fetcher(soundtrackBase + path, {
    headers: range ? { Origin: origin, Range: 'bytes=0-0' } : { Origin: origin },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
}

function verifyResponse(response: Response, path: string) {
  assert.ok(response.ok, 'Soundtrack HTTP ' + response.status + ': ' + path);
  const cors = response.headers.get('access-control-allow-origin');
  assert.ok(cors === '*' || cors === origin, 'Soundtrack CORS: ' + path);
}

const compositionKey = (name: string) => name.replace(/-v[12]\.[a-f0-9]{12}\.m4a$/, '');

export async function verifySoundtrackCdn(fetcher: typeof fetch = fetch) {
  const manifest = await request(fetcher, 'playlist.json');
  verifyResponse(manifest, 'playlist.json');
  const data: unknown = await manifest.json();
  const source = [...new Set([...playlist(data, 'menu'), ...playlist(data, 'workshop')])];
  const campaigns = modes.map((mode) => ({ mode, tracks: playlist(data, mode) }));
  assert.ok(source.length >= 48, 'At least the original 48 recordings must be published');
  assert.deepEqual(campaigns.flatMap(({ tracks }) => tracks).toSorted(), source.toSorted());
  for (const { tracks } of campaigns) {
    assert.ok(tracks.length >= 2, 'Each campaign has its own score');
    assert.deepEqual(
      tracks.filter((name) => name.includes('-v1.')).map(compositionKey),
      tracks.filter((name) => name.includes('-v2.')).map(compositionKey),
      'Soundtrack takes do not form complete pairs',
    );
  }
  await Promise.all(
    campaigns.map(async ({ tracks }) => {
      const path = tracks[0]!;
      const track = await request(fetcher, path, true);
      try {
        verifyResponse(track, path);
      } finally {
        await track.body?.cancel();
      }
    }),
  );
  return { recordings: source.length, campaigns };
}
