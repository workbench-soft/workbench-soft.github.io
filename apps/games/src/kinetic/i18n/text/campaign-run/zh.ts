import type en from './en.ts';

export default {
  bestResult: '最佳练习成绩',
  bestRun: '最佳练习运行：{s} 秒。零件越少排名越靠前；用时决定平局。',
  noParts: '未使用玩家放置的零件。',
  personal: '这些成绩仅自己可见。房间验证由服务器完成。',
  saved: '检查点已保存在此设备上。',
  saveFailed: '无法保存检查点。',
  summary: '尝试与已保存设计',
  attempts: {
    one: '已记录 {n} 次尝试',
    few: '已记录 {n} 次尝试',
    many: '已记录 {n} 次尝试',
    other: '已记录 {n} 次尝试',
  },
  hints: { one: '使用了 {n} 个提示', few: '使用了 {n} 个提示', many: '使用了 {n} 个提示', other: '使用了 {n} 个提示' },
  best: {
    one: '最佳成功设计：放置了 {n} 个零件。',
    few: '最佳成功设计：放置了 {n} 个零件。',
    many: '最佳成功设计：放置了 {n} 个零件。',
    other: '最佳成功设计：放置了 {n} 个零件。',
  },
  unavailable: '此设备上无法查看尝试记录。',
  retry: '重试会保留你的蓝图。本地自动保存会保留已提交的修改；命名备份会保存检查点。',
  replay: '重播此设计',
  save: '保存设计检查点',
  open: '打开已保存的检查点',
} satisfies typeof en;
