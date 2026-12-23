import { verifyLiquifyEndurance } from './paint-browser-soak-liquify.mjs';
import { verifyRetouchToolEndurance } from './paint-browser-soak-retouch-tools.mjs';
import { verifySmudgeEndurance } from './paint-browser-soak-smudge.mjs';
import { verifySpotEndurance } from './paint-browser-soak-spot.mjs';

export async function verifyRetouchEndurance(browser, url) {
  const liquify = await verifyLiquifyEndurance(browser, url);
  const smudge = await verifySmudgeEndurance(browser, url);
  const spotHealing = await verifySpotEndurance(browser, url);
  const retouchTools = await verifyRetouchToolEndurance(browser, url);
  return { liquify, smudge, spotHealing, retouchTools };
}
