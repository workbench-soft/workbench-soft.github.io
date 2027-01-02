import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { offerLocalCampaign } from './campaign-recovery.ts';
import { rememberCampaignSession, readCampaignSession } from './campaign-session.ts';
import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { updateFeedback } from './feedback-ui.ts';

const room = 'p-' + 'a'.repeat(24);
const url = new URL('https://games.example/games/kinetic/?lang=ru&room=' + room);
const level = CAMPAIGN_SERIES[0]!.missions[0]!.id;
const id = '12345678-1234-4123-8123-123456789012';
const assign = vi.fn<(url: URL) => void>();
const confirm = vi.fn<(message: string) => boolean>();
const create = vi.fn<(value: unknown) => Promise<{ id: string }>>();
const list = vi.fn<() => Promise<unknown[]>>();
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<(key: string, text: string) => void>() }));
vi.mock('./local-draft-storage.ts', () => ({
  openLocalDrafts: async () => ({ create, list, close: vi.fn<() => void>() }),
}));

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
  vi.stubGlobal('window', { confirm, localStorage });
  vi.stubGlobal('location', { assign, search: url.search });
  confirm.mockReturnValue(true);
  list.mockResolvedValue([]);
  create.mockResolvedValue({ id });
  rememberCampaignSession(localStorage, room, level);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('opens a device draft without overwriting the private campaign route', async () => {
  await offerLocalCampaign(room, url);
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ level }));
  const next = assign.mock.calls[0]![0] as URL;
  expect(next.searchParams.get('draft')).toBe(id);
  expect(next.searchParams.get('lang')).toBe('ru');
  expect(next.searchParams.has('room')).toBe(false);
  expect(readCampaignSession(localStorage, 'gravity', false)?.room).toBe(room);
});

it('reuses a saved attempt for the same mission', async () => {
  rememberCampaignSession(localStorage, 'local-' + id, level);
  list.mockResolvedValue([{ id, backup: { level } }]);
  await offerLocalCampaign(room, url);
  expect(create).not.toHaveBeenCalled();
  expect(assign).toHaveBeenCalledOnce();
});

it('ignores invitations, other rooms and ambiguous campaigns', async () => {
  await offerLocalCampaign(room, new URL(url.href + '#invite=' + 'a'.repeat(64)));
  const other = 'p-' + 'b'.repeat(24);
  await offerLocalCampaign(other, new URL(url.href.replace(room, other)));
  rememberCampaignSession(localStorage, room, CAMPAIGN_SERIES[1]!.missions[0]!.id);
  await offerLocalCampaign(room, url);
  expect(confirm).not.toHaveBeenCalled();
});

it('does nothing after cancellation', async () => {
  confirm.mockReturnValue(false);
  await offerLocalCampaign(room, url);
  expect(list).not.toHaveBeenCalled();
  expect(assign).not.toHaveBeenCalled();
});

it('reports a load failure instead of replacing an unreadable draft', async () => {
  list.mockRejectedValueOnce(Error('blocked'));
  await offerLocalCampaign(room, url);
  expect(updateFeedback).toHaveBeenCalledWith('notice', expect.any(String));
  expect(create).not.toHaveBeenCalled();
  expect(assign).not.toHaveBeenCalled();
});
