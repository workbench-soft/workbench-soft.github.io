import { drag } from './paint-browser-move.mjs';

const tool = (page, name) => page.locator('[data-tool="' + name + '"]').click();
const fill = (page, id, value) => page.locator('#' + id).fill(String(value));

async function stroke(page, name, options, from, to) {
  await tool(page, name);
  for (const [id, value] of Object.entries(options)) await fill(page, id, value);
  await drag(page, from, to);
}

async function softSelection(page) {
  await tool(page, 'rectSelect');
  await fill(page, 'selectionFeather', 8);
  await drag(page, { x: 30, y: 20 }, { x: 90, y: 80 });
}

async function filledShape(page) {
  await tool(page, 'rect');
  await page.locator('#filled').check();
  await stroke(page, 'rect', { size: 4, opacity: 50 }, a, b);
}

async function outline(page) {
  await tool(page, 'ellipse');
  await page.locator('#filled').uncheck();
  await stroke(page, 'ellipse', { size: 6, opacity: 50 }, a, b);
}

async function clone(page) {
  await tool(page, 'clone');
  await fill(page, 'size', 18);
  await page.locator('#sample').click();
  await drag(page, { x: 20, y: 20 }, { x: 20, y: 20 });
  await drag(page, { x: 70, y: 60 }, { x: 95, y: 70 });
}

async function moveKey(page, key) {
  await tool(page, 'transform');
  await page.locator('#stage').focus();
  await page.keyboard.press(key);
}

async function setOpacity(page, value) {
  await page.locator('#layerOpacity').fill(String(value));
  await page.locator('#layerOpacity').blur();
}

async function select(page, name) {
  await page.getByRole('button', { name: 'Select ' + name, exact: true }).click();
}

// Each entry makes exactly one Undo step. `prepare` runs first and changes no pixels.
export const exactSteps = [
  ['brush', (p) => stroke(p, 'brush', { size: 14, opacity: 60, brushFeather: 40, color: '#d02050' }, a, b)],
  ['pencil', (p) => stroke(p, 'pencil', { size: 5, opacity: 45, color: '#1060e0' }, b, a)],
  ['eraser', (p) => stroke(p, 'eraser', { size: 16, opacity: 35 }, { x: 10, y: 50 }, { x: 110, y: 50 })],
  ['clone', clone],
  ['brush in a soft selection', (p) => stroke(p, 'brush', { size: 30, opacity: 70 }, a, b), softSelection],
  ['fill in a soft selection', (p) => stroke(p, 'fill', { opacity: 55, tolerance: 255, color: '#20c080' }, c, c)],
  ['filled shape in a soft selection', filledShape],
  ['clear a soft selection', (p) => p.locator('#clear').click()],
  ['clear the inverted selection', (p) => p.locator('#clear').click(), (p) => p.locator('#invert').click()],
  ['ellipse outline', outline, (p) => p.locator('#deselect').click()],
  ['copy a soft selection to a layer', (p) => p.locator('#liftCopy').click(), softSelection],
  ['cut a soft selection to a layer', (p) => p.locator('#liftCut').click(), softSelection],
  ['move a layer', (p) => moveKey(p, 'Shift+ArrowRight')],
  ['layer opacity', (p) => setOpacity(p, 37)],
  ['layer blend', (p) => p.locator('#layerBlend').selectOption('overlay')],
  ['layer order', (p) => p.locator('#layerDown').click()],
  ['duplicate layer', (p) => p.locator('#layerDuplicate').click()],
  ['delete layer', (p) => p.locator('#layerDelete').click()],
  ['hide a layer', (p) => p.getByRole('button', { name: 'Visibility of Glow', exact: true }).click()],
  ['show a layer', (p) => p.getByRole('button', { name: 'Visibility of Glow', exact: true }).click()],
  ['merge down', (p) => p.locator('#layerMerge').click(), (p) => select(p, 'Ink')],
];

const a = { x: 15, y: 25 };
const b = { x: 100, y: 75 };
const c = { x: 60, y: 50 };
