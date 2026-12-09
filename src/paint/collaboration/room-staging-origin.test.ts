import { afterEach, expect, it, vi } from 'vitest';
import { serviceOrigin } from '../../../apps/paint/src/protocol';
import { createRoomV3Api } from './room-v3-api';
import { parseRoomInvitation, roomInvitationUrl } from './room-invitation';
import { defaultRoomServiceOrigin, publishedRoomEditorOrigin } from './room-staging-origin';

const stageEditor = 'https://paint-stage.example.test:8443';
const stageService = 'https://paint-stage.example.test:9443';
const room = 'a'.repeat(32);
const token = 'b'.repeat(64);

function configure(editor = stageEditor, service = stageService, page = editor) {
  vi.stubEnv('PUBLIC_PAINT_STAGING_EDITOR_ORIGIN', editor);
  vi.stubEnv('PUBLIC_PAINT_STAGING_SERVICE_ORIGIN', service);
  vi.stubGlobal('location', { origin: page });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('keeps production and loopback transport pinned on ordinary builds', () => {
  configure('', '', publishedRoomEditorOrigin);
  expect(defaultRoomServiceOrigin()).toBe(serviceOrigin);
  expect(createRoomV3Api({ origin: 'http://127.0.0.1:8791' }).origin).toBe('http://127.0.0.1:8791');
  expect(() => createRoomV3Api({ origin: stageService })).toThrow();
  expect(() => parseRoomInvitation(stageEditor + '/paint/#room=' + room + '&invite=' + token)).toThrow();
});

it('pairs V3 requests and invitation links with the same isolated staging build', async () => {
  configure();
  const fetch = vi.fn(async () => new Response('{}'));
  const api = createRoomV3Api({ fetch });
  await api.reserve({ room, token }, 'Synthetic staging artwork');
  expect(defaultRoomServiceOrigin()).toBe(stageService);
  expect(fetch).toHaveBeenCalledWith(
    stageService + '/v1/rooms',
    expect.objectContaining({ headers: expect.objectContaining({ 'X-Paint-Document-Version': '3' }) }),
  );
  const invitation = roomInvitationUrl(room, token, 3);
  expect(invitation.startsWith(stageEditor + '/paint/#')).toBe(true);
  expect(parseRoomInvitation(invitation)).toEqual({ room, invite: token, documentVersion: 3 });
  expect(() => parseRoomInvitation(invitation.replace(stageEditor, publishedRoomEditorOrigin))).toThrow();
  expect(() => createRoomV3Api({ origin: serviceOrigin })).toThrow();
  expect(() => createRoomV3Api({ origin: 'https://another.example.test' })).toThrow();
});

it.each([
  [stageEditor, ''],
  ['', stageService],
  [stageEditor, 'http://paint-stage.example.test'],
  [stageEditor, stageService + '/path'],
  [stageEditor, stageService + '?key=value'],
  [stageEditor, stageEditor],
  [stageEditor, serviceOrigin],
  [stageEditor, 'https://paint-sync.workbench-soft.com.:9443'],
  [publishedRoomEditorOrigin, stageService],
  [stageEditor, stageService, publishedRoomEditorOrigin],
])('fails closed for an invalid or wrong-host staging pair', (editor, service, page = editor) => {
  configure(editor, service, page);
  expect(() => createRoomV3Api()).toThrow();
  expect(() => roomInvitationUrl(room, token, 3)).toThrow();
});
