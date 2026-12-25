import { IDBFactory } from 'fake-indexeddb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { observeCampaign, loadCampaignRecords } from './campaign-notebook.ts';
import { campaignId } from '../shared/machine-curated-campaign.ts';
import type { EditorState } from './state.ts';

const state = () =>
  ({
    connected: true,
    level: -2,
    room: 'observation-room',
    running: true,
    won: false,
    phase: 'running',
    runControl: { runId: 'run-a', switchRevision: 0 },
    member: { role: 'editor' },
    design: { parts: [{ id: 'challenge-ball' }, { id: 'player-wheel' }], links: [] },
  }) as unknown as EditorState;

afterEach(() => vi.unstubAllGlobals());

describe('W05 authoritative run observations', () => {
  it('reconciles a newer completed run after reconnect instead of crediting the stale run', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory());
    vi.stubGlobal('window', new EventTarget());
    const s = state();
    await observeCampaign(s);
    s.connected = false;
    await observeCampaign(s);
    s.connected = true;
    s.running = false;
    s.phase = 'victory';
    s.won = true;
    s.runControl = { runId: 'run-b', switchRevision: 0 };
    await observeCampaign(s);
    await observeCampaign(s);
    expect(await loadCampaignRecords()).toMatchObject([
      { level: campaignId(-2), attempts: 2, completed: true, bestParts: 1 },
    ]);
    const reloaded = state();
    Object.assign(reloaded, { running: false, phase: 'victory', won: true, runControl: s.runControl });
    await observeCampaign(reloaded);
    expect((await loadCampaignRecords())[0].attempts).toBe(2);
  });

  it('does not invent an attempt for viewers or snapshots without a server run identity', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory());
    vi.stubGlobal('window', new EventTarget());
    const s = state();
    s.member = { role: 'viewer' } as EditorState['member'];
    await observeCampaign(s);
    s.member = { role: 'editor' } as EditorState['member'];
    s.runControl = undefined;
    s.phase = 'victory';
    s.won = true;
    await observeCampaign(s);
    expect(await loadCampaignRecords()).toEqual([]);
  });

  it('stores metrics for generated local missions without treating them as curated campaign results', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory());
    vi.stubGlobal('window', new EventTarget());
    const s = state();
    Object.assign(s, { level: 3, running: false, phase: 'victory', won: true, member: undefined });
    await observeCampaign(s, { elapsedMs: 500, inventory: { ball: 1 } });
    expect(await loadCampaignRecords(3)).toMatchObject([
      {
        level: 3,
        completed: true,
        bestResult: { parts: 1, elapsedMs: 500, inventory: { ball: 1 } },
      },
    ]);
    expect(await loadCampaignRecords()).toEqual([]);
  });
});
