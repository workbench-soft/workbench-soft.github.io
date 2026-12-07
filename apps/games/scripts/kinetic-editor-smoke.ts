import type { Page } from 'playwright';
import { cameraSmoke } from './kinetic-camera-smoke.ts';
import { mechanicalSnapSmoke } from './kinetic-mechanical-snap-smoke.ts';
import { panelSmoke } from './kinetic-panel-smoke.ts';
import { groupSmoke } from './kinetic-group-smoke.ts';
import { historySmoke } from './kinetic-history-smoke.ts';
import { fragmentSmoke } from './kinetic-fragment-smoke.ts';
import { portSmoke } from './kinetic-port-smoke.ts';
import { libraryDiscoverySmoke } from './kinetic-library-discovery-smoke.ts';

export async function editorSmoke(a: Page, b: Page) {
  await portSmoke(a);
  await cameraSmoke(a, b);
  await mechanicalSnapSmoke(a, b);
  await panelSmoke(a, b);
  await groupSmoke(a, b);
  await historySmoke(a);
  await fragmentSmoke(a);
  await libraryDiscoverySmoke(a);
}
