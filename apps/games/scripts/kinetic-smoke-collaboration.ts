import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { manualSwitchSmoke } from './kinetic-manual-switch-smoke.ts';
import { pneumaticSmoke } from './kinetic-pneumatic-smoke.ts';
import { pulseButtonSmoke } from './kinetic-button-smoke.ts';
import { circuitSmoke } from './kinetic-circuit-smoke.ts';
import { transmissionSmoke } from './kinetic-transmission-smoke.ts';
import { precisionSmoke } from './kinetic-precision-smoke.ts';
import { inverterSmoke } from './kinetic-inverter-smoke.ts';
import { initialPlacementSmoke } from './kinetic-placement-smoke.ts';
import { selectionSmoke } from './kinetic-selection-smoke.ts';
import { keyboardSmoke } from './kinetic-keyboard-smoke.ts';
import { toolbarSmoke } from './kinetic-toolbar-smoke.ts';
import { resumeSmoke } from './kinetic-resume-smoke.ts';
import { loadSmoke } from './kinetic-load-smoke.ts';
import { heavySoak } from './kinetic-heavy-soak.ts';
import { campaignSmoke } from './kinetic-campaign-smoke.ts';
import { idleFrameSmoke } from './kinetic-idle-frame-smoke.ts';
import { winchSmoke } from './kinetic-winch-smoke.ts';
import { weldSmoke } from './kinetic-weld-smoke.ts';
import { v2Smoke } from './kinetic-v2-smoke.ts';
import { offlineProjectSmoke } from './kinetic-offline-project-smoke.ts';
import { transportRecoverySmoke } from './kinetic-transport-recovery-smoke.ts';
import { runSharedPhaseSmoke } from './kinetic-run-shared-phase-smoke.ts';
import { frictionClutchSmoke } from './kinetic-friction-clutch-smoke.ts';
import { audioSmoke } from './kinetic-audio-smoke.ts';
import { tutorialSmoke } from './kinetic-tutorial-smoke.ts';
import { starterSmoke } from './kinetic-starter-smoke.ts';
import { inspectorExperienceSmoke } from './kinetic-inspector-experience-smoke.ts';
import { withSmokePages } from './kinetic-smoke-pages.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { expandInspectorTools } from './kinetic-panel-smoke-support.ts';

async function beforePeer(a: Page) {
  await heavySoak(a);
  await keyboardSmoke(a);
}

// The checks that share one room, in their original order.
export async function collaborationShard(browser: Browser, origin: string) {
  await inspectorExperienceSmoke(browser, origin);
  await starterSmoke(browser, origin);
  await tutorialSmoke(browser, origin);
  await withSmokePages(
    browser,
    origin,
    async (a, b, hintRequests) => {
      await transportRecoverySmoke(browser, origin);
      assert.equal(await a.locator('#objective-title').textContent(), 'Hamster express');
      const partId = await initialPlacementSmoke(a, b);
      await selectionSmoke(a, b, partId);
      await runSharedPhaseSmoke(a, b);
      await toolbarSmoke(a, b);
      await circuitSmoke(a, b);
      await transmissionSmoke(a, b);
      await inverterSmoke(a, b);
      await precisionSmoke(a, b);
      await weldSmoke(a, b);
      await v2Smoke(a, b);
      const originalRoom = a.url();
      await manualSwitchSmoke(a, b);
      for (const page of [a, b]) {
        await page.goto(originalRoom);
        await connected(page);
        await expandInspectorTools(page);
      }
      await pneumaticSmoke(a, b);
      await pulseButtonSmoke(a, b);
      await winchSmoke(a, b);
      await frictionClutchSmoke(a, b);
      await campaignSmoke(a, b, hintRequests);
      await idleFrameSmoke(a);
      await accessibilitySmoke([a, b]);
      await loadSmoke(a);
      await resumeSmoke(a);
      await offlineProjectSmoke(a);
      await offlineProjectSmoke(b);
    },
    beforePeer,
  );
  await audioSmoke(browser, origin);
}
