import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { openBackups } from './blueprint-backup-storage.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { revealPanel } from './panel-ui.ts';

export function openCampaignCheckpoints() {
  const details = el('blueprint-backups-panel').querySelector('details');
  if (!details) return;
  revealPanel('inspector');
  openContainingDetails(details);
  details.scrollIntoView({ block: 'center' });
  details.querySelector('summary')?.focus();
}

export async function saveCampaignCheckpoint(s: EditorState) {
  if (!s.connected || !s.revision || s.member?.role === 'viewer')
    throw Error('Connect as an editor to save a checkpoint.');
  const backup = decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    savedAt: Date.now(),
    level: s.level,
    design: s.design,
    name: ('Checkpoint · ' + (getLevel(s.level)?.title ?? 'Free workshop')).slice(0, 80),
  });
  const db = await openBackups();
  try {
    await db.add(backup);
  } finally {
    db.close();
  }
  window.dispatchEvent(new Event('kinetic-backups-updated'));
}
