// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { equalizePartHeights } from './equal-part-heights.ts';

const tile = (name: string, hidden = '') =>
  `<div class="part-tile" ${hidden}><button class="part">${name}</button></div>`;
const library = (tiles: string) => `<main class="panel-body"><h2>Parts</h2><div id="library">${tiles}</div></main>`;
const root = () => document.getElementById('library')!;
const panel = () => document.querySelector('main')!;
let size: string;
const equalize = () => {
  equalizePartHeights(root());
  size = root().style.getPropertyValue('--part-block-size');
};
const measure = (heights: number[]) =>
  document.querySelectorAll('.part').forEach((part, index) => {
    part.getBoundingClientRect = () => ({ height: heights[index] }) as DOMRect;
  });

afterEach(() => document.body.replaceChildren());

describe('Part buttons across family grids', () => {
  beforeEach(() => {
    document.body.innerHTML = library(tile('Beam') + tile('Ball') + tile('Fan', 'hidden') + tile('Gear'));
    measure([135.5, 199.5, 400, 151.5]);
    equalize();
  });

  it('take the height of the tallest visible one', () => {
    expect(size).toBe('199.5px');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part buttons when a filter hides them all', () => {
  beforeEach(() => {
    document.body.innerHTML = library(tile('Beam', 'hidden'));
    measure([120]);
    root().style.setProperty('--part-block-size', '90px');
    equalize();
  });

  it('lose the shared size', () => {
    expect(size).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part buttons while the closed panel has no layout', () => {
  beforeEach(() => {
    document.body.innerHTML = library(tile('Beam') + tile('Ball'));
    measure([0, 0]);
    root().style.setProperty('--part-block-size', '121.5px');
    equalize();
  });

  it('keep the last size', () => {
    expect(size).toBe('121.5px');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part panel scrolled down while the buttons are measured', () => {
  beforeEach(() => {
    document.body.innerHTML = library(tile('Beam'));
    document.querySelector('.part')!.getBoundingClientRect = () => {
      panel().scrollTop = 40;
      return { height: 120 } as DOMRect;
    };
    panel().scrollTop = 900;
    equalize();
  });

  it('gets its scroll position back', () => {
    expect(panel().scrollTop).toBe(900);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
