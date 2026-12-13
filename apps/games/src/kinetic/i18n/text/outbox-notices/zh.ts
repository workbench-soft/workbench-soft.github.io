import type en from './en.ts';

export default {
  offlineUnsupported: '此浏览器不支持离线重新打开。请导出项目以保留备份。',
  offlinePreparing: '正在准备离线项目所需的文件…',
  offlineNotReady: '离线文件尚未就绪。请保持此页面打开，或联网后重试。',
  offlinePending: '有待完成的离线更新。请关闭 Kinetic 标签页并联网重新打开以完成更新。',
  offlineReady: '本地项目已可离线重新打开和运行。',
  offlineIncomplete: '离线文件不完整。请联网重新打开以准备文件。',
  offlineFailed: '无法保存离线文件。仍可导出本地项目。',
  rejected: '编辑被拒绝。你的原始更改已保留在本地。',
  storageReload: '本地编辑存储不可用。请重新加载以恢复待处理的编辑，然后再编辑。',
  resetFirst: '请先重置模拟，再更改蓝图。',
  waitRun: '请等待已保存的模拟操作完成后再更改工坊。',
  otherTab: '另一个标签页有待处理的编辑。请在同步后重试。',
  storageError: '本地编辑存储不可用。请重新加载后再编辑。',
  protocol: '房间编辑协议不可用。请重新连接后再编辑。',
  waiting: '正在等待本地命令存储或上一次编辑。请再试一次。',
  notQueued: '无法将编辑加入队列。请检查更改后重试。',
} satisfies typeof en;
