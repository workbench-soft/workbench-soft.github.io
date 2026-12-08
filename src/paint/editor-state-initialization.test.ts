import { expect, it } from 'vitest';
import { drawing } from './editor/state-drawing.js';
import { inpaint } from './editor/state-inpaint.js';
import { input } from './editor/state-input.js';
import { model } from './editor/state-model.js';
import { models } from './editor/state-models.js';
import { recovery } from './editor/state-recovery.js';
import { shared } from './editor/state-shared.js';
import { surfaces } from './editor/state-surfaces.js';
import { ui } from './editor/state-ui.js';
import { upscale } from './editor/state-upscale.js';
import { view } from './editor/state-view.js';

it('does not allocate undefined startup slots before the explicit editor initializers', () => {
  for (const state of [drawing, models, recovery, shared, surfaces, ui, upscale, view]) {
    expect(Object.keys(state)).toEqual([]);
  }
  expect(Object.keys(input)).toEqual(['selectionVersion']);
  expect(Object.keys(inpaint)).toEqual(['aiRelease']);
  expect(Object.keys(model)).toEqual(['compositionCorrection']);
  expect(input.selectionVersion).toBe(0);
  expect(inpaint.aiRelease).toBeNull();
  expect(model.compositionCorrection).toBeUndefined();
});
