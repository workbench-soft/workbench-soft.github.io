import { requestDropMode } from './file-drop-dialog.js';
import { chooseDropMode, dropAsLayer, isBlankDocument } from './file-drop-policy.js';

type Version = readonly [unknown, unknown, boolean];
type Ports = {
  version(): Version;
  busy(): boolean;
  blank(): Parameters<typeof isBlankDocument>;
  settleOpacity(): void;
  openFile(file: File, asLayer: boolean, fromDrop: boolean): Promise<boolean>;
  say(message: string): void;
  ownerDocument: Document;
};

export async function importDroppedFiles(files: File[], before: Version, ports: Ports) {
  const current = (version: Version) => !ports.busy() && ports.version().every((value, i) => value === version[i]);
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
