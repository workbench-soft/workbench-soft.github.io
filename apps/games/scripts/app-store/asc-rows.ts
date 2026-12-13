// App Store Connect calls for the store scripts: one signed call through asc-client.ts of the workspace repo, the
// app of the bundle, the version being prepared, a file upload and the age rating answers.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export type Row = { id: string; attributes: Record<string, any> };
export const BUNDLE = 'com.workbenchsoft.games';
export const release = JSON.parse(readFileSync('store/app-store-release.json', 'utf8'));

const root = process.env.WBS_ROOT ?? 'C:/WBS';
const { asc } = (await import(pathToFileURL(join(root, 'scripts', 'asc-client.ts')).href)) as {
  asc: (method: string, path: string, body?: unknown) => Promise<{ status: number; json: any }>;
};

export async function call(method: string, path: string, body?: unknown): Promise<Row[]> {
  const r = await asc(method, path, body);
  if (r.status >= 300) throw new Error(`${method} ${path}: ${r.status} ${JSON.stringify(r.json?.errors?.[0])}`);
  const data = r.json?.data;
  return data ? (Array.isArray(data) ? data : [data]) : [];
}

export async function app(): Promise<Row> {
  const [row] = await call('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`);
  if (!row) throw new Error(`No App Store Connect app for ${BUNDLE}`);
  return row;
}

export async function preparing(appId: string): Promise<Row> {
  const [row] = await call('GET', `/v1/apps/${appId}/appStoreVersions?filter[appStoreState]=PREPARE_FOR_SUBMISSION`);
  if (!row) throw new Error('No version in PREPARE_FOR_SUBMISSION');
  return row;
}

/** Reserves a file row, sends each part, then commits it with the MD5. */
export async function upload(type: string, file: string, relationships: object) {
  const bytes = readFileSync(file);
  const fileName = file.split('/').pop();
  const [row] = await call('POST', `/v1/${type}`, {
    data: { type, attributes: { fileName, fileSize: bytes.length }, relationships },
  });
  for (const op of row.attributes.uploadOperations) {
    const headers = Object.fromEntries(op.requestHeaders.map((h: any) => [h.name, h.value]));
    const res = await fetch(op.url, {
      method: op.method,
      headers,
      body: bytes.subarray(op.offset, op.offset + op.length),
    });
    if (!res.ok) throw new Error(`${fileName} upload ${res.status}`);
  }
  const sourceFileChecksum = createHash('md5').update(bytes).digest('hex');
  await call('PATCH', `/v1/${type}/${row.id}`, {
    data: { type, id: row.id, attributes: { uploaded: true, sourceFileChecksum } },
  });
}

/** Party games with typed guesses in private rooms, moderated Kinetic missions and banner ads. */
export function ageRating(): Record<string, string | boolean> {
  const none = ['alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'horrorOrFearThemes'];
  none.push('matureOrSuggestiveThemes', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor');
  none.push('sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'violenceCartoonOrFantasy');
  none.push('violenceRealistic', 'violenceRealisticProlongedGraphicOrSadistic', 'gunsOrOtherWeapons');
  const answers: Record<string, string | boolean> = Object.fromEntries(none.map((k) => [k, 'NONE']));
  for (const k of ['gambling', 'unrestrictedWebAccess', 'lootBox', 'ageAssurance', 'healthOrWellnessTopics'])
    answers[k] = false;
  for (const k of ['parentalControls', 'socialMedia', 'datingAndRelationships', 'sharedLocation']) answers[k] = false;
  for (const k of ['advertising', 'messagingAndChat', 'userGeneratedContent']) answers[k] = true;
  return answers;
}
