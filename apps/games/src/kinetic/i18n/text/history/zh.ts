import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  reconnect: '请重新连接以使用已保存的编辑历史。',
  membership: '需要加入房间才能使用编辑历史。',
  viewer: '旁观成员无法撤销或重做编辑。',
  runBlocked: '请等待模拟操作保存后再使用编辑历史。',
  reset: '请先重置模拟，再撤销或重做。',
  unsupported: '此房间不支持撤销和重做。请重新连接以检查支持情况。',
  storageError: '本地编辑存储不可用。请重新加载后再使用历史。',
  storageLoading: '正在打开本地编辑存储，稍后即可使用历史。',
  pending: '请等待待处理的编辑确认后再使用历史。',
  waiting: '正在等待你已保存的编辑历史。',
  undo: '撤销',
  redo: '重做',
  nothingUndo: '已保存的历史中没有可撤销的操作。',
  nothingRedo: '已保存的历史中没有可重做的操作。',
  limitsUndo: '在当前场景限制内无法撤销此更改。',
  limitsRedo: '在当前场景限制内无法重做此更改。',
  changedUndo: '这些零件或连接已更改，无法撤销。',
  changedRedo: '这些零件或连接已更改，无法重做。',
  undoSteps: forms('可撤销 {n} 步', '可撤销 {n} 步'),
  redoSteps: forms('可重做 {n} 步', '可重做 {n} 步'),
  title: '你的编辑历史',
  changed: '你已保存的历史已更改。请查看最新操作后再试。',
} satisfies typeof en;
