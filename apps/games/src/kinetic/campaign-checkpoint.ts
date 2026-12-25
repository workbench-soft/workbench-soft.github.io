import { decodeBackup } from '../shared/machine-blueprint-backup.ts';
import { missionTitle } from './mission-level-text.ts';
import { openBackups } from './blueprint-backup-storage.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { revealPanel } from './panel-ui.ts';
import { localBackupCopy } from './local-backup-copy.ts';
import { fill } from './i18n/define.ts';
import { projectPanels } from './project-panels-loader.ts';
import { updateFeedback } from './feedback-ui.ts';
import { lazyContentCopy } from '../components/kinetic/lazy-content-copy.ts';

export async function openCampaignCheckpoints() {
  try {
    await projectPanels.ready();
  } catch {
    return updateFeedback('notice', lazyContentCopy().failed);
  }
  const details = el('blueprint-backups-panel').querySelector('details');
  if (!details) return;
  revealPanel('inspector');
  openContainingDetails(details);
  const summary = details.querySelector('summary');
  summary?.scrollIntoView({ block: 'start', inline: 'nearest' });
  summary?.focus({ preventScroll: true });
}

function checkpointName(title?: string) {
  const t = localBackupCopy();
  return fill(t.checkpointName, { title: title ?? t.freeWorkshop }).slice(0, 80);
}

export async function saveCampaignCheckpoint(s: EditorState) {
  if (!s.connected || !s.revision || s.member?.role === 'viewer') throw Error(localBackupCopy().checkpointEditor);
  const backup = decodeBackup({
    schemaVersion: 1,
    catalogVersion: 1,
    savedAt: Date.now(),
    level: s.level,
    design: s.design,
    name: checkpointName(missionTitle(s.level)),
  });
  const db = await openBackups();
  try {
    await db.add(backup);
  } finally {
    db.close();
  }
  window.dispatchEvent(new Event('kinetic-backups-updated'));
}
