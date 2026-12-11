import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: '选区或工坊已变化。请检查后再排列。',
  sent: '已发送选区排列。',
  notSent: '排列未发送。请检查选区后重试。',
  moveCancelled: '排列选区前已取消移动。',
  reconnect: '请重新连接后再排列零件。',
  waitRun: '请等待模拟操作保存后再排列零件。',
  resetRun: '请先重置模拟再排列零件。',
  viewOnly: '仅查看成员无法排列零件。',
  select: '请选择要排列的可编辑零件。',
  unsupported: '此房间无法使用排列工具。请重新连接以检查支持情况。',
  unavailable: '无法排列此选区。',
  waitEdit: '请等待编辑保存后再排列零件。',
  left: '左边缘',
  center: '水平中心',
  right: '右边缘',
  top: '上边缘',
  middle: '垂直中心',
  bottom: '下边缘',
} satisfies ArrangeText;
