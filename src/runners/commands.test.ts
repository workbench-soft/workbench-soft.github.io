import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runnerCommands, runnerSource } from './commands';

describe('runner onboarding commands', () => {
  it('publishes one shell-appropriate command per supported OS without credentials', () => {
    expect(runnerCommands.map((item) => item.id)).toEqual(['mac', 'windows']);
    for (const item of runnerCommands) {
      expect(item.command).toContain(runnerSource);
      expect(item.command).not.toMatch(/TOKEN|password|admin:org|gh auth/);
    }
    expect(runnerCommands[0].command).toMatch(/^\/bin\/bash -c "\$\(curl -fsSL /);
    expect(runnerCommands[1].command).toMatch(/^& \(\[scriptblock\]::Create\(\(irm /);
  });
  it('keeps the main README and the website on the same setup entrypoints', () => {
    const readme = readFileSync('README.md', 'utf8');
    for (const item of runnerCommands) expect(readme).toContain(item.command);
    const page = readFileSync('src/runners/RunnerPage.astro', 'utf8');
    const notes = readFileSync('src/runners/RunnerNotes.astro', 'utf8');
    expect(page).toContain('<Commands lang={lang} />');
    expect(notes).toContain('owner-setup');
    expect(page).toContain('role="status"');
  });
});
