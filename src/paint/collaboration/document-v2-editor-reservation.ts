import * as Y from 'yjs';
import { readDocumentV2, type DocumentV2Snapshot } from './document-v2-read';
import type { DocumentV2History } from './document-v2-history';
import type { DocumentV2Capability, DocumentV2EditKind, DocumentV2Ticket } from './document-v2-editor-types';
import type { SharedRole } from './editor-port';

export type DocumentV2Reservation = {
  ticket: DocumentV2Ticket;
  kind: DocumentV2EditKind;
  bytes: Uint8Array;
  base: DocumentV2Snapshot;
  author: string;
  revision: number | null;
  finish: () => void;
  committing: boolean;
};

export type DocumentV2CommandOptions = {
  doc: Y.Doc;
  history: DocumentV2History;
  capability: DocumentV2Capability;
  role: () => SharedRole;
  busy: () => boolean;
  blocked: () => boolean;
  changed: () => void;
  failed: (error: unknown) => void;
  recover: (snapshot: DocumentV2Snapshot) => Promise<void>;
};

export function createDocumentV2Reservation(
  options: DocumentV2CommandOptions,
  kind: DocumentV2EditKind,
): DocumentV2Reservation {
  const base = readDocumentV2(options.doc),
    checkpoint = options.capability.checkpoint();
  if (kind !== 'add' && checkpoint?.epoch !== base.epoch) throw new Error('Shared generation is not confirmed.');
  const ticket = Object.freeze({ id: Symbol('shared-result') });
  return {
    ticket,
    kind,
    base,
    bytes: Y.encodeStateAsUpdate(options.doc),
    author: options.capability.memberId(),
    revision: checkpoint?.revision ?? null,
    finish: options.capability.trackDraft?.() ?? (() => {}),
    committing: false,
  };
}
