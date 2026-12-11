import type en from './en.ts';

export default {
  unavailable: '私密任务验证暂时不可用。',
  retry: '重新检查验证是否可用',
  summary: '验证并保存私密任务修订版',
  intro:
    '导出你的私密任务草稿，完成它的玩家挑战，再导出你的尝试。将两个文件提交到当前档案，由服务器验证。参考解法私密保存，不会分享给其他玩家。',
  legend: '任务和完成的搭建',
  draft: '私密任务草稿文件',
  attempt: '导出的玩家尝试文件',
  submit: '验证并保存到我的档案',
  stop: '停止等待',
  revisionId: '已验证私密修订版 ID',
  note: '这会保存一个不可更改的私密修订版。它不会自动分享，也不计入战役进度。',
  checking: '正在检查两个任务文件…',
  replaying: '服务器正在重放你的玩家尝试…',
  exists: '已验证的修订版已存在。',
  saved: '已保存已验证的私密修订版。',
  stopped: '已停止等待。服务器可能仍会完成验证；请在冷却后重试。',
} satisfies typeof en;
