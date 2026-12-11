import type en from './en.ts';

export default {
  noSignal: '没有数字信号。',
  changed: '模拟已更改。请重新捕获当前运行。',
  partGone: '此零件已不可用。请选择其他零件。',
  interrupted: '连接中断。请重新连接以继续检查。',
  off: '已关闭。开启后可在不改动机器的情况下检查真实物理。',
  reconnect: '请重新连接以继续实时检查。',
  unsupported: '此房间不支持实时检查。请重新连接以检查支持情况。',
  select: '选择一个零件，检查它的运动、接触和信号。',
  hidden: '页面隐藏时检查会暂停。',
  active: '实时检查已开启。读数每秒最多更新四次。',
  waiting: '正在等待所选零件的当前模拟状态…',
  removed: '已移除的零件',
} satisfies typeof en;
