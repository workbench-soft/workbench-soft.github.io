import { parseArgs } from 'node:util';
import { loadRoomBackup } from './room-backup/load.mjs';
import { openBackup, writeBackup, writeKeys } from './room-backup/folder.mjs';

const usage = `Usage, with the member key in PAINT_ROOM_TOKEN for a backup:
  room-backup.mjs backup --room <id> --folder <new folder>
  room-backup.mjs verify --folder <backup>
  room-backup.mjs restore --folder <backup> --key-file <new file>
Options: --service <origin>, --editor <origin>`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: Object.fromEntries(
    ['room', 'folder', 'key-file', 'service', 'editor'].map((name) => [name, { type: 'string' }]),
  ),
});
const required = (name) => {
  if (!values[name]) throw new Error(`--${name} is missing.\n${usage}`);
  return values[name];
};
const service = { origin: values.service, editorOrigin: values.editor };

const commands = {
  async backup(tool) {
    const token = process.env.PAINT_ROOM_TOKEN;
    if (!token) throw new Error('PAINT_ROOM_TOKEN is empty.\n' + usage);
    const credential = { room: required('room'), token };
    const api = await tool.openBackupApi(service, credential);
    const folder = required('folder');
    const backup = await writeBackup(folder, (save) => tool.exportRoomBackup(api, credential, save));
    const { read } = await openBackup(folder);
    await tool.verifyRoomBackup(backup, read);
    return `Saved revision ${backup.revision} with ${backup.assets.length} pictures to ${folder}.`;
  },
  async verify(tool) {
    const { backup, read } = await openBackup(required('folder'));
    await tool.verifyRoomBackup(backup, read);
    return `The backup is complete: ${backup.assets.length} pictures from ${backup.createdAt}.`;
  },
  async restore(tool) {
    const { backup, read } = await openBackup(required('folder'));
    const keyFile = required('key-file');
    const api = tool.createBackupApi({ ...service, documentVersion: backup.documentVersion });
    const reserved = (credential) => writeKeys(keyFile, credential);
    const { credential, layers } = await tool.restoreRoomBackup(api, backup, read, reserved);
    const invitation = await tool.inviteToRestoredRoom(api, credential, backup.documentVersion);
    await writeKeys(keyFile, { ...credential, invitation }, 'w');
    return `Restored ${layers} layers to a new room, and they match. The owner key and an editor link are in ${keyFile}.`;
  },
};

try {
  const command = commands[positionals[0]];
  if (!command || positionals.length !== 1) throw new Error(usage);
  console.log(await command(await loadRoomBackup()));
} catch (error) {
  console.error(error instanceof Error ? error.message : 'The room backup failed.');
  process.exitCode = 1;
}
