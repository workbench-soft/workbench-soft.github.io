import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { connected, dismissWelcome, openPanel } from './kinetic.ts';

describe('Kinetic local blueprint save, preview, validation and import', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/kinetic/?new=1');
    await connected(page);
    await expect(page).toBeAccessible();
    await dismissWelcome(page);
    await openPanel(page, 'inspector');
    const panel = page.locator('#blueprint-backups-panel');
    await panel.locator('summary').click();
    await expect(page).toBeAccessible();
    await panel.getByLabel('Backup name', { exact: true }).fill('Accessible workshop');
    await panel.getByRole('button', { name: 'Save blueprint', exact: true }).click();
    await panel.getByText('Blueprint saved on this device.', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
    const pending = page.waitForEvent('download');
    await panel.getByRole('button', { name: 'Export JSON', exact: true }).click();
    const download = await pending;
    expect(await download.failure()).toBeNull();
    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const buffer = Buffer.concat(chunks);
    expect(buffer.byteLength).toBeGreaterThan(0);
    expect(buffer.byteLength).toBeLessThanOrEqual(256 * 1024);
    const input = panel.getByLabel('Import blueprint', { exact: true });
    await input.setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"bad":true}'),
    });
    await panel.getByText('Invalid blueprint backup', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
    await input.setInputFiles({ name: download.suggestedFilename(), mimeType: 'application/json', buffer });
    await panel.getByRole('img', { name: 'Accessible workshop blueprint preview', exact: true }).waitFor();
    await expect(page).toBeAccessible();
    await panel.getByRole('button', { name: 'Import as separate backup', exact: true }).click();
    await panel.getByText('Imported as a separate local backup.', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
  });
});
