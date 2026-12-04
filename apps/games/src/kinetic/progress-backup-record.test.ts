import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { newCampaignRecord } from './campaign-notebook-record.ts';
import {
  decodeProgressBackup,
  parseProgressBackup,
  PROGRESS_BYTES,
  PROGRESS_RECORDS,
} from './progress-backup-record.ts';

async function fixture() {
  const identity = (await currentMissionProgressIdentity(-2))!;
  return {
    kind: 'kinetic-personal-progress',
    schemaVersion: 1,
    catalogVersion: 1,
    savedAt: 1,
    completed: [{ level: -2, identities: [identity] }],
    notebook: [{ ...newCampaignRecord(identity), completed: true, attempts: 3, bestParts: 2 }],
  };
}

describe('W10 portable progress validation', () => {
  it('round trips only whitelisted history fields without credentials or verification claims', async () => {
    const value = await fixture();
    const incoming = {
      ...value,
      token: 'secret-token',
      participantId: 'actor',
      completed: [{ ...value.completed[0], source: 'room-credit', cookie: 'private-cookie' }],
      notebook: [{ ...value.notebook[0], room: 'private-room', runId: 'private-run' }],
    };
    expect(parseProgressBackup(JSON.stringify(incoming))).toEqual(value);
    expect(decodeProgressBackup(incoming)).toEqual(value);
  });

  it('rejects malformed versions and invalid results before importing', async () => {
    const value = await fixture();
    for (const patch of [
      { schemaVersion: 2 },
      { catalogVersion: 2 },
      { savedAt: -1 },
      { completed: [value.completed[0], value.completed[0]] },
      { completed: [{ level: -1, identities: [] }] },
      { completed: [{ level: 3, identities: value.completed[0].identities }] },
      { completed: [{ level: -2, identities: [value.completed[0].identities[0], value.completed[0].identities[0]] }] },
      { notebook: [{ ...value.notebook[0], bestParts: -1 }] },
      { notebook: [{ ...value.notebook[0], bestParts: 241 }] },
      { notebook: [{ ...value.notebook[0], attempts: Infinity }] },
      { notebook: [{ ...value.notebook[0], completed: false }] },
      { notebook: [value.notebook[0], value.notebook[0]] },
      { completed: Array(PROGRESS_RECORDS + 1).fill(value.completed[0]) },
    ])
      expect(() => decodeProgressBackup({ ...value, ...patch })).toThrow(/Invalid|Unsupported|Duplicate/);
    expect(() => parseProgressBackup('invalid')).toThrow(/Unexpected|JSON/);
    expect(() => parseProgressBackup(' '.repeat(PROGRESS_BYTES + 1))).toThrow('exceeds 5 MB');
  });
});
