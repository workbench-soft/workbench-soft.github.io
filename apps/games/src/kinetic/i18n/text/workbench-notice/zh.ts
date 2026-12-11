import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: '正在连接房间。连接后请再试一次。',
  helpFailed: '帮助无法加载。请检查网络后再次点击“帮助”。',
  moveBeforeMode: '切换模拟模式前已取消移动。',
  moveResized: '工作台尺寸已变化，移动已取消。',
  offline: '离线',
  fixLinks: '请修复连接',
  phases: { edit: '编辑', running: '运行中', paused: '已暂停', victory: '成功', timeout: '超时' },
  run: '运行机器',
  resume: '继续',
  runAgain: '再次运行',
  checkingProfile: '正在检查个人资料…',
  profileUnavailable: '个人资料不可用。请再试一次。',
  invalidShare: '请输入有效的任务链接或访问码。',
} satisfies WorkbenchNoticeText;
