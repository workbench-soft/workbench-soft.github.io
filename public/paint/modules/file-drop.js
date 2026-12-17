// Generated from src/paint/engine/file-drop.ts. Do not edit directly.
import { requestDropMode } from './file-drop-dialog.js';
import { chooseDropMode, dropAsLayer, isBlankDocument } from './file-drop-policy.js';
export async function importDroppedFiles(files, before, ports) {
  const current = (version) => !ports.busy() && ports.version().every((value, i) => value === version[i]);
  if (!files.length || !current(before)) return;
  if (files.some((file) => !file.type.startsWith('image/'))) return ports.say('Drop image files only.');
  const shared = before[2];
  if (shared && files.length > 1) return ports.say('Drop one image at a time in shared projects.');
  ports.settleOpacity();
  const version = ports.version();
  const mode = await chooseDropMode(!shared && isBlankDocument(...ports.blank()), shared, () =>
    requestDropMode(files.length, ports.ownerDocument),
  );
  if (!mode || !current(version)) return;
  for (const [index, file] of files.entries()) {
    if (ports.busy() || !(await ports.openFile(file, dropAsLayer(mode, index), true))) break;
  }
}
