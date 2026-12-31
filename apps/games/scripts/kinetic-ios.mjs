import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const bundleId = 'com.workbenchsoft.kinetic';
const mode = process.argv[2];
if (mode !== 'test' && mode !== 'release') throw new Error('Choose test or release');
const adAppId =
  mode === 'release' ? 'ca-app-pub-8598703460892343~2777232068' : 'ca-app-pub-3940256099942544~1458002511';

if (!existsSync('dist/games/kinetic/index.html')) throw new Error('Missing bundled Kinetic page');

const replacements = [
  ['capacitor.config.ts', 'com.workbenchsoft.games', bundleId],
  ['capacitor.config.ts', 'Workbench Games', 'Kinetic'],
  ['ios/App/App.xcodeproj/project.pbxproj', 'com.workbenchsoft.games', bundleId],
  ['ios/App/App/Info.plist', 'Workbench Games', 'Kinetic'],
  ['ios/App/App/Info.plist', 'ca-app-pub-8598703460892343~7030083713', adAppId],
  ['dist/index.html', '/games/index.html', '/games/kinetic/index.html'],
  ['dist/index.html', 'Workbench Games', 'Kinetic'],
];

const changes = new Map();
for (const [path, original, replacement] of replacements) {
  const before = changes.get(path) ?? readFileSync(path, 'utf8');
  if (!before.includes(original)) throw new Error('Unexpected iOS staging input: ' + path);
  changes.set(path, before.replaceAll(original, replacement));
}
for (const [path, content] of changes) writeFileSync(path, content);
