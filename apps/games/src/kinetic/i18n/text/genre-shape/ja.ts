import type en from './en.ts';

export default {
  length: '長さ（px）',
  mirrored: '反転',
  resized: '長さ {length} px。離すと適用されます。',
  applied: '長さを {length} px にしました。',
  cancelled: '長さの変更を取り消しました。',
  notSent: '長さを送信できませんでした。再接続してもう一度お試しください。',
} satisfies typeof en;
