import { limits, type Member, type ServerMessage } from '../../../apps/paint/src/protocol';
import { roomUpdateId } from './room-session-types';
import type { PaintPresence } from './presence-types';

const object = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Invalid room message.');
  return value as Record<string, unknown>;
};
const revision = (value: unknown) => {
  if (!Number.isSafeInteger(value) || (value as number) < 0) throw new TypeError('Invalid room revision.');
  return value as number;
};
const id = (value: unknown) => {
  if (typeof value !== 'string' || !roomUpdateId.test(value)) throw new TypeError('Invalid room operation ID.');
  return value;
};
const epoch = (value: unknown) => {
  if (value === undefined) return {};
  if (!Number.isSafeInteger(value) || (value as number) < 1) throw new TypeError('Invalid room epoch.');
  return { epoch: value as number };
};
function member(value: unknown): Member {
  const raw = object(value);
  if (!['owner', 'editor', 'viewer'].includes(String(raw.role)) || !Number.isSafeInteger(raw.expiresAt))
    throw new TypeError('Invalid room member.');
  return { id: id(raw.id), role: raw.role as Member['role'], expiresAt: raw.expiresAt as number };
}
export function readRoomMessage(raw: unknown): ServerMessage {
  const maximum = Math.ceil(limits.documentBytes / 3) * 4 + limits.peers * limits.presenceBytes + 16_384;
  if (typeof raw !== 'string' || raw.length > maximum) throw new RangeError('Room frame exceeds its limit.');
  const value = object(JSON.parse(raw));
  if (value.v !== 1) throw new TypeError('Unsupported room protocol.');
  if (value.type === 'state') return value as ServerMessage;
  if (value.type === 'update' || value.type === 'ack') {
    if (value.durable !== true) throw new TypeError('Room commit is not durably acknowledged.');
    const base = {
      v: 1 as const,
      id: id(value.id),
      revision: revision(value.revision),
      durable: true as const,
      ...epoch(value.epoch),
    };
    if (value.type === 'ack') return { ...base, type: 'ack' };
    if (typeof value.update !== 'string' || value.update.length > Math.ceil(limits.updateBytes / 3) * 4)
      throw new RangeError('Room update exceeds its limit.');
    return { ...base, type: 'update', update: value.update };
  }
  if (value.type === 'reject') {
    if (typeof value.reason !== 'string' || value.reason.length > 120) throw new TypeError('Invalid rejection.');
    return {
      v: 1,
      type: 'reject',
      id: value.id === '' ? '' : id(value.id),
      reason: value.reason,
      revision: revision(value.revision),
      ...epoch(value.epoch),
    };
  }
  if (value.type === 'generation') {
    const next = epoch(value.epoch);
    if (
      !next.epoch ||
      (value.documentVersion !== 2 && value.documentVersion !== 3) ||
      value.durable !== true ||
      !['resize', 'checkpoint', 'restore'].includes(String(value.reason))
    )
      throw new TypeError('Invalid generation event.');
    return {
      v: 1,
      type: 'generation',
      id: id(value.id),
      epoch: next.epoch,
      revision: revision(value.revision),
      documentVersion: value.documentVersion,
      reason: value.reason as 'resize' | 'checkpoint' | 'restore',
      durable: true,
    };
  }
  if (value.type === 'presence') {
    if (raw.length > limits.presenceBytes + 512) throw new RangeError('Room presence exceeds its limit.');
    return { v: 1, type: 'presence', member: member(value.member), presence: value.presence as PaintPresence | null };
  }
  if (value.type === 'leave') return { v: 1, type: 'leave', memberId: id(value.memberId) };
  if (value.type === 'access-denied' && ['access-changed', 'access-expired-or-revoked'].includes(String(value.reason)))
    return { v: 1, type: 'access-denied', reason: value.reason as 'access-changed' | 'access-expired-or-revoked' };
  throw new TypeError('Unknown room message.');
}

export function readRoomTicket(value: unknown, now: number) {
  const ticket = object(value);
  if (
    ticket.v !== 1 ||
    typeof ticket.ticket !== 'string' ||
    !/^[a-f0-9]{64}$/.test(ticket.ticket) ||
    !Number.isSafeInteger(ticket.expiresAt) ||
    (ticket.expiresAt as number) <= now
  )
    throw new TypeError('Invalid room connection ticket.');
  return ticket.ticket;
}
