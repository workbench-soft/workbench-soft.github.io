import { verifyLiquifyEndurance } from './paint-browser-soak-liquify.mjs';
import { verifySmudgeEndurance } from './paint-browser-soak-smudge.mjs';

export async function verifyRetouchEndurance(browser, url) {
  const liquify = await verifyLiquifyEndurance(browser, url);
  const smudge = await verifySmudgeEndurance(browser, url);
  return { liquify, smudge };
}
