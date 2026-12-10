import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: '本地项目尚未就绪。请重新打开后再编辑此选区。',
  reconnect: '请重新连接后再复制或删除此选区。',
  reset: '请先重置模拟，再复制或删除选区。',
  localSaving: '请等待本地项目保存完成后再编辑此选区。',
  localRecover: '请先恢复或重新打开此本地项目，再编辑此选区。',
  membership: '需要加入房间才能进行组操作。',
  viewer: '旁观成员无法复制或删除选区。',
  unsupported: '此房间不支持组操作。请重新连接以检查支持情况。',
  storageError: '本地编辑存储不可用。请重新加载后再编辑此选区。',
  storageLoading: '正在打开本地编辑存储，稍后即可编辑此选区。',
  pending: '请等待待处理的编辑确认后再编辑此选区。',
  selectTwo: '请至少选择两个可编辑的现有零件。任务锁定的零件无法更改。',
  duplicateHint: '复制所有选中的零件及其内部连接。',
  deleteHint: '删除所有选中的零件及其全部连接。',
  duplicatingLocal: '正在复制选区。本地项目保存后将选中副本。',
  deletingLocal: '正在删除选区。等待本地项目保存。',
  duplicatingRoom: '正在复制选区。房间确认更改后将选中副本。',
  deletingRoom: '正在删除选区。等待房间确认更改。',
  duplicated: forms('已复制 {n} 个零件。房间已确认更改。', '已复制 {n} 个零件。房间已确认更改。'),
  moveCancelled: '组移动已取消，因为选中的零件或模拟发生了变化。',
  moveUnavailable: '移动组需要已连接且可编辑的房间。请重置模拟后再编辑。',
} satisfies typeof en;
