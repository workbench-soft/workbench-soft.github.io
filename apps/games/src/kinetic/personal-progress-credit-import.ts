import {
  decodeVerifiedCredits,
  creditVersions,
  type VerifiedCredits,
} from '../shared/machine-verified-credit-ledger.ts';
import { deviceCompletion, type DeviceCompletion, type CompletionVersion } from './personal-progress-record.ts';

export function deviceCredits(value: VerifiedCredits): DeviceCompletion[] {
  const ledger = decodeVerifiedCredits(value);
  const versions = new Map<number, CompletionVersion[]>();
  for (const identity of creditVersions(ledger)) {
    const entries = versions.get(identity.missionId) ?? [];
    entries.push({ identity, source: 'room-credit' });
    versions.set(identity.missionId, entries);
  }
  return ledger.completed.map((level) => {
    const entry = deviceCompletion(level, 'room-credit');
    const identities = versions.get(level);
    if (identities) entry.versions = identities;
    return entry;
  });
}
