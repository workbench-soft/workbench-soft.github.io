import { inspectorProjectCopy } from './inspector-project-copy.ts';

export function InspectorProject() {
  return (
    <>
      <div id="campaign-jump-panel"></div>
      <div id="campaign-progress-panel"></div>
      <div id="part-budget-panel"></div>
      <div class="field">
        {inspectorProjectCopy().physics} <output>60 Hz</output>
      </div>
      <div id="sound-panel"></div>
      <div id="rejected-edits-panel"></div>
      <div id="blueprint-backups-panel"></div>
      <div id="local-drafts-panel"></div>
      <div id="progress-backups-panel"></div>
      <div id="offline-status-panel"></div>
      <div id="diagnostics-panel"></div>
      <div id="autosave-recovery-panel"></div>
      <div id="room-access-panel"></div>
      <div id="room-mode-panel"></div>
      <div id="recent-projects-panel"></div>
    </>
  );
}
