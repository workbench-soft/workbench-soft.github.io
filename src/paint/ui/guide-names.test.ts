import { readFileSync } from 'node:fs';
import { afterEach, expect, it } from 'vitest';
import { toolText } from './palette-copy';
import { paintLanguages } from './paint-language';
import { loadUiText, uiText } from './ui-text';

const guide = (language: string) =>
  readFileSync(new URL(`../../pages/${language}/docs/paint.md`, import.meta.url), 'utf8');

afterEach(() => loadUiText('en'));

// A guide helps only when it names the buttons as the editor shows them.
it.each(paintLanguages.filter((language) => language !== 'en'))(
  'names the controls of Paint in %s',
  async (language) => {
    await loadUiText(language);
    const text = guide(language);
    const { panel, inpaint, upscale, layer, dialog } = uiText();
    const names = [
      panel.setAnchor,
      panel.size,
      panel.feather,
      panel.inpaintSelection,
      inpaint.local,
      inpaint.texture,
      upscale.showOriginal,
      upscale.savePng,
      upscale.openNew,
      layer.saveProject,
      dialog.recentFiles,
      dialog.save,
      toolText('transform', language)[0],
      toolText('upscale', language)[0],
    ];
    expect(names.filter((name) => !text.includes(`**${name}**`))).toEqual([]);
  },
);
