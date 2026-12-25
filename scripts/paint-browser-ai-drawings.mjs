import assert from 'node:assert/strict';
import { runSelectionChecks } from './paint-browser-ai-photo-run.mjs';
import { loadPicture } from './paint-browser-picture-asset.mjs';

// OpenMoji 15.0.0 line drawings by the OpenMoji project, CC BY-SA 4.0, https://openmoji.org.
// Each animal is one object made of separate strokes.
const base = 'https://raw.githubusercontent.com/hfg-gmuend/openmoji/15.0.0/black/svg/';
const drawings = {
  cat: ['1F408', '8946bf2ce888c1ef224c1a2b03651609a5facc0491bfcdb7322da1c8116e0423'],
  snail: ['1F40C', 'c3629f3c3f7557a6afe7a893d756fefa78acf2fb18bc0bb8e34df62a92044d1d'],
  horse: ['1F40E', '813975e013676824ab5ea3646e4b3d1eecaebe5743078c1b2ec198df28515020'],
  dog: ['1F415', '1883bc9a8eec88065425e2cb4b801696f1d9a0734b00d83e43652739f02a6e22'],
  elephant: ['1F418', '5b9ca97b2193a32feb098ee316b9a548f91ec8abf19e43b398d9454f9baa1046'],
  bee: ['1F41D', 'fa1cebee3aa0e88731d824ff60e1721d8ee05fda5915dc5e3e29f0ec6dedbda4'],
  fish: ['1F41F', 'b75eef81350052da2c7ca8569bc37f86f32908e51a2d4872d33c17edaf2a5a87'],
  turtle: ['1F422', '4c617d364f6451249a06ed42e5b97344a1ccd5e19d8bf4d323f3e7cb111cfc22'],
  owl: ['1F989', 'b281eb165317fddc63becfdb2a19ca56975ba6b0a5696f537f2540b4ed90ea52'],
  butterfly: ['1F98B', 'a089d7e39aed63ebb945aee24dfd64949dd5b855615909f7438a76a7d47cb65c'],
};
const sheet = (body) => {
  const text = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">${body}</svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(text).toString('base64');
};
const place = (href, x, y, size) => `<image href="${href}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;

async function* cases() {
  const names = Object.keys(drawings);
  const images = [];
  for (const [file, sha256] of Object.values(drawings)) {
    const bytes = await loadPicture({ url: `${base}${file}.svg`, sha256 });
    images.push('data:image/svg+xml;base64,' + bytes.toString('base64'));
  }
  for (const [i, name] of names.entries()) {
    const drawing = place(images[i], 40, 50, 260);
    // The neighbour must stay out of the selection.
    const neighbour = place(images[(i + 1) % images.length], 420, 90, 180);
    const paper = '<rect width="640" height="360" fill="#fff"/>';
    yield { name, method: 'fast', image: sheet(paper + drawing + neighbour), cutout: sheet(drawing) };
  }
}

await runSelectionChecks(cases(), (name, { iou }) =>
  assert.ok(iou >= 0.95, `${name} must be selected with all its separate strokes, IoU ${iou}`),
);
