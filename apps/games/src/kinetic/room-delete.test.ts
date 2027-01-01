import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { rememberCampaignSession, readCampaignSession } from './campaign-session.ts';
import { rememberDraft } from './local-route.ts';
import { enrollMember, MembershipError } from './member-connect.ts';
import { rememberWorkshop, resumeWorkshop } from './phone-resume.ts';
import { openRecentProjects } from './recent-project-storage.ts';
import { deleteRoom } from './room-delete.ts';
import { readLastRoom, rememberRoom, validRoom } from './room-resume.ts';

const room = 'p-' + 'a'.repeat(24);
const other = 'p-' + 'b'.repeat(24);
const draft = '12345678-1234-4123-8123-123456789012';
const url = new URL('https://games.example/games/kinetic/');
const level = CAMPAIGN_SERIES[0]!.missions[0]!.id;
const response = (status: number) => vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status }));

beforeEach(async () => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
  vi.stubGlobal('indexedDB', new IDBFactory());
  rememberRoom(room);
  rememberCampaignSession(localStorage, room, level);
  const db = await openRecentProjects();
  await db.remember({ schemaVersion: 1, room, level, lastSeen: 1, won: false, rev: 1 });
  db.close();
});

afterEach(() => vi.unstubAllGlobals());

it('removes only the deleted campaign room and keeps a newer local workshop on Android', async () => {
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true, getPlatform: () => 'android' });
  rememberDraft(draft);
  rememberCampaignSession(localStorage, 'local-' + draft, level);
  await deleteRoom(room, response(204));
  expect(resumeWorkshop(validRoom)).toBe('/games/kinetic/?draft=' + draft);
  expect(readCampaignSession(localStorage, 'gravity', true)?.room).toBe('local-' + draft);
  expect(readCampaignSession(localStorage, 'gravity', false)).toBeUndefined();
});

it('drops a deleted room from Continue when another player learns it is gone', async () => {
  await expect(enrollMember(room, url, response(410))).rejects.toBeInstanceOf(MembershipError);
  expect(readLastRoom()).toBeNull();
  expect(readCampaignSession(localStorage, 'gravity', false)).toBeUndefined();
  const db = await openRecentProjects();
  expect(await db.list()).toEqual([]);
  db.close();
});

it('leaves a newer room intact when confirming an earlier deletion', async () => {
  rememberRoom(other);
  rememberCampaignSession(localStorage, other, level);
  await deleteRoom(room, response(410));
  expect(readLastRoom()).toBe(other);
  expect(readCampaignSession(localStorage, 'gravity', false)?.room).toBe(other);
});

it.each([403, 503])('preserves progress on membership error %i', async (status) => {
  await expect(enrollMember(room, url, response(status))).rejects.toBeInstanceOf(MembershipError);
  expect(readLastRoom()).toBe(room);
  expect(readCampaignSession(localStorage, 'gravity', false)?.room).toBe(room);
});

it('keeps the room when the deletion request fails', async () => {
  await expect(deleteRoom(room, response(503))).rejects.toThrow('room-delete:503');
  expect(readLastRoom()).toBe(room);
  expect(readCampaignSession(localStorage, 'gravity', false)?.room).toBe(room);
});

it('does not report a confirmed deletion as failed when storage is unavailable', async () => {
  vi.stubGlobal('localStorage', undefined);
  vi.stubGlobal('indexedDB', undefined);
  await expect(deleteRoom(room, response(204))).resolves.toBeUndefined();
});

it('clears the deleted Android destination even if last room storage points elsewhere', async () => {
  rememberRoom(other);
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true, getPlatform: () => 'android' });
  rememberWorkshop('room', room);
  await deleteRoom(room, response(204));
  expect(resumeWorkshop(validRoom)).toBeNull();
  expect(readLastRoom()).toBe(other);
});
