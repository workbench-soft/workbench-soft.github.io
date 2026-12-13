import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'ボール',
    planks: '板とレール',
    blocks: 'ブロックとおもり',
    motors: 'モーターと駆動',
    linkages: '機械リンク',
    electricity: '電気',
    air: '空気と磁石',
    targets: 'ターゲットと容器',
    toys: 'おもちゃ',
  },
  notInMission: 'このミッションでは使えません',
  left: forms('残り {n}', '残り {n}'),
  sceneLimit: 'シーンの上限に達しました',
  dragCancelled: '工房かプレビューが変わったため、配置のドラッグを取り消しました。',
} satisfies typeof en;
