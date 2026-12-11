import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: '球',
    planks: '木板与轨道',
    blocks: '方块与重物',
    motors: '电机与驱动',
    linkages: '机械连杆',
    electricity: '电路',
    air: '气动与磁力',
    targets: '目标与容器',
    toys: '玩具',
  },
  notInMission: '本任务不可用',
  left: forms('剩余 {n}', '剩余 {n}'),
  sceneLimit: '已达场景上限',
  dragCancelled: '工坊或预览已更改，放置拖动已取消。',
} satisfies typeof en;
