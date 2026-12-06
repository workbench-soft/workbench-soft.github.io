import { describe, expect, it } from 'vitest';
import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId } from './machine-v2-id.ts';
import { referenceMissionContract } from './machine-mission-contract.ts';
import { V2_IDENTITY_FIXTURES } from './machine-v2-identity-fixtures.ts';

describe('W06 published seed compatibility', () => {
  it('pins every objective pattern, obstacle path and both namespace boundaries', async () => {
    for (const [seed, missionRevision, referenceRevision] of V2_IDENTITY_FIXTURES) {
      const id = v2LevelId(seed);
      const contract = await referenceMissionContract(id, generateV2(id));
      expect({ seed, missionRevision: contract.missionRevision }).toEqual({ seed, missionRevision });
      expect({ seed, referenceRevision: contract.referenceRevision }).toEqual({ seed, referenceRevision });
    }
  });
});
