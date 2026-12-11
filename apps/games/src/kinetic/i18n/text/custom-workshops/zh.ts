import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  heading: '你的工坊',
  intro: '继续已保存的搭建、恢复本地蓝图，或在共享工坊中自由搭建。',
  openFree: '打开自由工坊',
  openSaved: '打开已保存的蓝图',
  free: '自由工坊',
  current: '当前工坊',
  resume: '继续',
  empty: '连接后，你保存的工坊链接会显示在这里。',
  viewer: '已验证的只读任务',
  access: '观看者权限 · 只读任务',
  remixOf: '混改自修订版：{id}',
  summary: forms(
    '运送目标：({x}, {y})。最长 {n} 秒。零件预算：{budget}。',
    '运送目标：({x}, {y})。最长 {n} 秒。零件预算：{budget}。',
  ),
  stock: '可用零件库存',
  askOwner: '如需搭建，请向所有者索取玩家链接。观看者权限从不包含私密解法。',
  close: '关闭任务查看器',
} satisfies typeof en;
