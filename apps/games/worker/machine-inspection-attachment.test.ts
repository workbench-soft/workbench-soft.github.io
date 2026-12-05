import { expect, it } from 'vitest';
import { decodeInspectionAttachment, saveInspectionAttachment } from './machine-inspection-attachment.ts';
import { inspectionRoom } from './machine-inspection-fixture.ts';
import type { Peer } from './machine-peer-access.ts';

it('decodes only bounded valid socket selection metadata and a deadline no more than one interval ahead', () => {
  const requestId = crypto.randomUUID(),
    value = { requestId, partId: 'ball', next: 1250 };
  expect(decodeInspectionAttachment({ ...value, pending: { huge: true }, timer: 1 }, 1000)).toEqual(value);
  expect(decodeInspectionAttachment({ next: 900 }, 1000)).toEqual({ next: 900 });
  for (const patch of [
    { next: NaN },
    { next: Infinity },
    { next: -1 },
    { next: 1251 },
    { next: 1000.5 },
    { requestId: 'bad' },
    { partId: 'x'.repeat(49) },
    { partId: null },
    { requestId: undefined },
  ])
    expect(decodeInspectionAttachment({ ...value, ...patch }, 1000)).toBeUndefined();
});
it('preserves current membership and read quotas while whitelisting a small attachment and clearing invalid data', async () => {
  const { viewer } = await inspectionRoom();
  const peer = viewer.deserializeAttachment() as Peer;
  viewer.serializeAttachment({ ...peer, read: { last: 99, tokens: 3 }, replayAt: 88 });
  const value = { requestId: crypto.randomUUID(), partId: 'ball', next: 100, pending: { bytes: 'x'.repeat(10000) } };
  saveInspectionAttachment(viewer, value);
  const saved = viewer.deserializeAttachment() as Peer;
  expect(saved).toMatchObject({ member: peer.member, read: { last: 99, tokens: 3 }, replayAt: 88 });
  expect(saved.inspection).toEqual({ requestId: value.requestId, partId: 'ball', next: 100 });
  expect(new TextEncoder().encode(JSON.stringify(saved)).byteLength).toBeLessThan(2048);
  saveInspectionAttachment(viewer);
  expect((viewer.deserializeAttachment() as Peer).inspection).toBeUndefined();
});
