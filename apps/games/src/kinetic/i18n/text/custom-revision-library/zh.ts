import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  summary: '你已验证的私密任务',
  intro: '按名称查找之前验证过的修订版。在你生成玩家链接之前，它们保持私密。',
  refresh: '刷新私密任务库',
  load: '加载已保存的修订版',
  select: '选择已保存的修订版',
  selected: '选中的私密修订版',
  budget: '玩家零件预算：{n}',
  download: '下载玩家挑战',
  loading: '正在加载已保存的修订版…',
  opening: '正在加载选中的任务…',
  loaded: forms('已加载 {n} 个已验证的修订版。', '已加载 {n} 个已验证的修订版。'),
  none: '还没有已验证的私密任务。',
  downloaded: '已下载玩家挑战，不含私密参考解法。',
} satisfies typeof en;
