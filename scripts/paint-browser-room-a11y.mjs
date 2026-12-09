import { auditPaintAccessibility } from './paint-browser-quality-audit.mjs';

export async function roomDialogAccessibility(page) {
  await auditPaintAccessibility(page.locator('[role="dialog"]').first(), 'Shared-room dialog');
}
