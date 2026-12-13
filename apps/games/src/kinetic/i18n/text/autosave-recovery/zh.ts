import type en from './en.ts';

export default {
  summary: '自动本地恢复',
  intro: '此设备上最近确认的公共工坊设计。不会覆盖在线房间。',
  revision: '修订 {rev}',
  parts: { one: '{n} 个零件', few: '{n} 个零件', many: '{n} 个零件', other: '{n} 个零件' },
  failed: '恢复失败。',
  export: '导出自动保存',
  keep: '保留为命名备份',
  kept: '命名备份已保存。',
  confirmFork: '要在新的私人工坊中恢复此设计吗？',
  created: '工坊已创建。',
  fork: '在新工坊中恢复',
} satisfies typeof en;
