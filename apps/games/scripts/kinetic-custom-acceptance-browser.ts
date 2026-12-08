import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { parsePrivateMission } from '../src/shared/machine-custom-draft-import.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { parsePlayerSession, createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import type { Profile } from './kinetic-profile-acceptance-http.ts';
import { openShared, buildAndSolve, exportedFile } from './kinetic-custom-acceptance-browser-page.ts';

export async function browserRemix(codes: { viewer: string; player: string; editor: string }, recipient: Profile) {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const viewport = { width: 390, height: 844 };
    const context = await browser.newContext({ viewport, extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.6' } });
    const viewer = await context.newPage();
    await openShared(viewer, codes.viewer);
    await viewer.getByText('Viewer access · Read-only mission', { exact: true }).waitFor();
    const forbidden = viewer.getByRole('button', {
      name: /Test construction|Save attempt checkpoint|Create private remix draft/,
    });
    assert.equal(await forbidden.count(), 0);
    await viewer.close();

    const player = await context.newPage();
    await openShared(player, codes.player);
    assert.equal(await player.getByRole('button', { name: 'Create private remix draft' }).count(), 0);
    await buildAndSolve(player);
    await context.close();

    const editorContext = await browser.newContext({ viewport, extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.7' } });
    await editorContext.addCookies([
      {
        name: 'kinetic_profile_v1',
        value: recipient.credential.slice('kinetic_profile_v1='.length),
        domain: '127.0.0.1',
        path: '/games/',
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
      },
    ]);
    const editor = await editorContext.newPage();
    await openShared(editor, codes.editor);
    await buildAndSolve(editor);
    const source = parsePlayerSession(await exportedFile(editor, 'Export attempt file'));
    await editor.getByRole('button', { name: 'Create private remix draft', exact: true }).press('Enter');
    await editor.getByRole('heading', { name: 'Private mission draft' }).waitFor();
    assert.equal(await editor.getByLabel('Optional hint').inputValue(), '');
    await accessibilitySmoke([editor]);
    const { design, options } = parsePrivateMission(await exportedFile(editor, 'Export private draft'));
    const draft = createCustomDraft(design, options);
    return { schemaVersion: 1, draft, attempt: createPlayerAttempt(playerChallengeFromDraft(draft), source.placed) };
  } finally {
    await browser.close();
  }
}
