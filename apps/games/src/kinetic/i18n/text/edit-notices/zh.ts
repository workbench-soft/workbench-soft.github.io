import type { EditNoticesText } from '../../../edit-notices-copy.ts';

export default {
  moveUnavailable: '此房间无法整组移动。请重新连接后再试。',
  historyUnavailable: '此房间无法撤销和重做。请重新连接后再试。',
  groupUnavailable: '此房间无法编辑组。请重新连接后再试。',
  groupActionsUnavailable: '此房间无法整组复制和删除。请重新连接后再试。',
  fitted: '场景已按最小缩放居中。平移视图可查看远处的零件。',
  outside: '整个选区必须位于工坊内。请移动视图或原始零件后重试。',
  noFit: '受可用零件、连接规则或场景限制，无法添加整个选区。',
  notQueued: '无法将选区更改加入队列。请等待同步后重试。',
} satisfies EditNoticesText;
