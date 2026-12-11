import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: '正在检查已保存的进度…',
  failed: '进度操作失败。',
  roomRemains: '{message}房间进度仍然可用。',
  interrupted: '中断的导入可以重试。确认即可完成合并。',
  ready: '进度备份已就绪。',
  recoveryUnavailable: '无法恢复已保存的进度。请检查设备存储后重试。',
  importUnfinished: '进度导入未完成。请解决存储错误后重试：{error}',
  storageUnavailable: '存储不可用',
  someRemain: '可能还残留部分本地进度。{error}',
  retryStorage: '请检查设备存储后重试。',
  noLocks:
    '此浏览器无法在多个标签页之间协调删除进度。请更新浏览器后重试。在浏览器设置中清除网站数据前，请先导出进度和项目。',
  invalidBackup: '不支持或无效的进度备份',
  invalidCompletions: '备份中的已完成任务无效',
  invalidMissionVersion: '备份中的任务版本无效',
  duplicateResult: '战役结果重复',
  tooLarge: '进度备份超过 5 MB',
  pendingImport: '请先完成当前的进度导入，再导入其他文件。',
  invalidMission: '已完成任务无效',
  invalidVersions: '完成版本无效',
  invalidVersion: '完成版本无效',
  duplicateVersion: '完成版本重复',
  mismatchedMission: '已完成任务不匹配',
  invalidLegacy: '旧版战役记录无效',
} satisfies ProgressBackupText;
