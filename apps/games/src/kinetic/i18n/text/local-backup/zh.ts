import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: '自动保存无效',
  invalidAutosaveRoom: '自动保存的房间无效',
  loading: '正在加载本地恢复…',
  saved: '已保存本地恢复副本。',
  none: '尚无本地恢复副本。',
  failed: '本地自动保存失败。在线房间不受影响。',
  invalidDesign: '设计无效，本地恢复未更新。',
  autosaveName: '工坊自动保存 {room}',
  tooLarge: '蓝图文件过大',
  invalidId: '备份 ID 无效',
  limit: '备份数量已达上限。请先导出并删除较早的备份。',
  notReady: '工坊尚未就绪',
  checkpointEditor: '请以编辑者身份连接以保存检查点。',
  checkpointName: '检查点 · {title}',
  freeWorkshop: '自由工坊',
} satisfies LocalBackupText;
