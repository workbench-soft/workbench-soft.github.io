import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../worker/room-object.ts', () => ({ RoomObject: vi.fn<() => void>() }));
vi.mock('../../worker/machine-room.ts', () => ({ MachineRoom: vi.fn<() => void>() }));
vi.mock('../../worker/machine-profile-object.ts', () => ({ MachineProfile: vi.fn<() => void>() }));

// Keep Worker globals out of the browser TypeScript program while testing the real entry.
const entryPath = '../../worker/index.ts';
type Assets = { ASSETS: { fetch: (request: Request) => Promise<Response> } };
const { default: worker } = (await import(entryPath)) as {
  default: { fetch: (request: Request, env: Assets) => Promise<Response> };
};

describe('Kinetic final hint deployment route', () => {
  it('handles requested hints before the asset fallback and keeps unrelated assets working', async () => {
    const fetch = vi.fn<(request: Request) => Promise<Response>>(async () => new Response('asset'));
    const env = { ASSETS: { fetch } };
    const response = await worker.fetch(
      new Request('https://games.example.test/api/kinetic/campaign-hint?mission=-2'),
      env,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ missionId: -2, hint: expect.any(String) });
    expect(fetch).not.toHaveBeenCalled();
    const asset = await worker.fetch(new Request('https://games.example.test/games/kinetic/'), env);
    expect(await asset.text()).toBe('asset');
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('keeps the unfinished guest profile API closed by default', async () => {
    const fetch = vi.fn<(request: Request) => Promise<Response>>(async () => new Response('asset'));
    const response = await worker.fetch(
      new Request('https://games.example.test/games/profile/kinetic/create', { method: 'POST' }),
      { ASSETS: { fetch } },
    );
    expect(response.status).toBe(404);
    const link = await worker.fetch(
      new Request('https://games.example.test/games/ws/machine/' + 'a'.repeat(24) + '/profile-link', {
        method: 'POST',
      }),
      { ASSETS: { fetch } },
    );
    expect(link.status).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('enables the exact public API path in Cloudflare asset-first routing', () => {
    const config = readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8');
    const routes = config.match(/"run_worker_first"\s*:\s*(\[[^\]]*\])/);
    expect(routes).not.toBeNull();
    // JSONC allows a trailing comma after the last route.
    const list = JSON.parse(routes![1].replace(/,\s*\]$/, ']'));
    expect(list).toContain('/api/kinetic/campaign-hint');
    expect(list).toContain('/api/kinetic/client-event');
  });
});
