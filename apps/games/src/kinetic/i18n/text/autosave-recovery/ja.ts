import type en from './en.ts';

export default {
  summary: '自動ローカル復元',
  intro: 'この端末にある公開工作室の最新の確定デザインです。オンラインのルームは上書きしません。',
  revision: 'リビジョン {rev}',
  parts: { one: '部品 {n} 個', few: '部品 {n} 個', many: '部品 {n} 個', other: '部品 {n} 個' },
  failed: '復元に失敗しました。',
  export: '自動保存を書き出す',
  keep: '名前付きバックアップとして保存',
  kept: '名前付きバックアップを保存しました。',
  confirmFork: 'このデザインを新しい非公開の工作室で復元しますか？',
  created: '工作室を作成しました。',
  fork: '新しい工作室で復元',
} satisfies typeof en;
