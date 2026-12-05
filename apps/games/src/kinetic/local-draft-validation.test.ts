import { describe, expect, it } from 'vitest';
import { decodeDraft, newDraft } from './local-draft-record.ts';
import { parseBackup, BACKUP_BYTES } from '../shared/machine-blueprint-backup.ts';
import { projectBackup } from './local-draft-test-fixtures.ts';

const ball = projectBackup.design.parts[0];
const design = (parts: unknown[], links: unknown[] = []) => ({ ...projectBackup, design: { parts, links } });
const invalid = [
  ['unknown kind', design([{ ...ball, kind: 'unsupported' }])],
  ['duplicate IDs', design([ball, ball])],
  ['missing endpoint', design([ball], [{ id: 'rope-a', from: ball.id, to: 'missing', length: 50 }])],
  ['nonfinite position', design([{ ...ball, x: Number.POSITIVE_INFINITY }])],
  [
    'invalid link type',
    design([ball, { ...ball, id: 'ball-b' }], [{ id: 'a', from: ball.id, to: 'ball-b', length: 50, type: 'invalid' }]),
  ],
  ['future schema', { ...projectBackup, schemaVersion: 2 }],
  ['missing schema', { ...projectBackup, schemaVersion: undefined }],
  ['future catalogue', { ...projectBackup, catalogVersion: 2 }],
  ['oversized name', { ...projectBackup, name: 'n'.repeat(81) }],
  ['unknown mission', { ...projectBackup, level: Number.MIN_SAFE_INTEGER }],
  ['oversized part count', design(Array.from({ length: 241 }, (_, n) => ({ ...ball, id: 'part-' + n })))],
  ['invalid timestamp', { ...projectBackup, savedAt: -1 }],
] as const;

describe('Kinetic project validation', () => {
  it.each(invalid)('rejects %s before creating a project', (_label, backup) => {
    expect(() => newDraft(backup as typeof projectBackup)).toThrow('Invalid blueprint backup');
  });

  it('rejects malformed JSON and oversized input before importing', () => {
    expect(() => parseBackup('{')).toThrow(SyntaxError);
    expect(() => parseBackup(' '.repeat(BACKUP_BYTES + 1))).toThrow('Blueprint file too large');
  });

  it('whitelists durable fields and rejects invalid project revisions', () => {
    const draft = newDraft(projectBackup);
    expect(decodeDraft({ ...draft, room: 'private', token: 'secret', won: true })).toEqual(draft);
    expect(() => decodeDraft({ ...draft, revision: -1 })).toThrow('Invalid local draft');
    expect(() => decodeDraft({ ...draft, revision: 1.5 })).toThrow('Invalid local draft');
  });
});
