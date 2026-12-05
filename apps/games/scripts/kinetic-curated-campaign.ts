import { readFile, writeFile } from 'node:fs/promises';
import { publishedCampaign } from '../src/shared/machine-curated-source.ts';

const path = new URL('../src/shared/machine-curated-campaign.json', import.meta.url);
const campaign = await publishedCampaign();
if (process.argv.includes('--write')) {
  await writeFile(path, JSON.stringify(campaign, null, 2) + '\n');
} else {
  const saved = JSON.parse(await readFile(path, 'utf8'));
  if (JSON.stringify(saved) !== JSON.stringify(campaign))
    throw Error('Curated campaign data is stale. Run node scripts/kinetic-curated-campaign.ts --write.');
}
console.log('Curated campaign metadata verified: ' + campaign.length + ' missions.');
