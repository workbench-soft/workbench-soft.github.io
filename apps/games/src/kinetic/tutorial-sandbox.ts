import type { BlueprintBackup } from '../shared/machine-blueprint-backup.ts';

export function tutorialSandbox(now = Date.now()): BlueprintBackup {
  return {
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Getting started · practice workshop',
    savedAt: now,
    level: -1,
    design: {
      parts: [
        { id: 'tutorial-switch', kind: 'manualSwitch', x: 680, y: 220, a: 0, switchOn: false },
        { id: 'tutorial-motor', kind: 'switchedWheel', x: 840, y: 220, a: 0 },
        { id: 'tutorial-cushion', kind: 'cushion', x: 480, y: 540, a: 0 },
      ],
      links: [],
    },
  };
}
